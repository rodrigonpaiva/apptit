import { createHash } from 'node:crypto';
import type { Scope, StockAuthorization, StockBatchSnapshot, StockBatchView, StockLedgerEntry, StockOperationKey, StockOutcome } from '@apptit/contracts';
import { fromScaled, scaledDecimal } from '@apptit/domain-values';
import type { StockCommand, StockDecision, StockRepository, StockTransactionState } from '../../application/stock.repository.js';
import { StockRepositoryError } from '../../application/stock.repository.js';
import { Prisma } from '../../generated/prisma/client.js';
import type { PrismaClient } from '../../generated/prisma/client.js';

const json = (value: unknown): Prisma.InputJsonValue => JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
const keyColumns = (key: StockOperationKey) => ({ ...key.scope, actorId: key.actorId, action: key.action, operationId: key.operationId });
const batchLock = (scope: Scope, id: string) => `stock-batch:${scope.tenantId}:${scope.siteId}:${id}`;
function retryable(error: unknown): boolean {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) return false;
  return error.code === 'P2034' || error.code === 'P2010' && ['40P01', '40001'].includes(String(error.meta?.['code']));
}

/** Sole Kitchen stock transaction adapter. No external publisher runs here. */
export class PrismaStockRepository implements StockRepository {
  constructor(private readonly db: PrismaClient) {}

  private async view(tx: Prisma.TransactionClient, id: string, scope: Scope): Promise<StockBatchView | null> {
    const row = await tx.stockBatch.findUnique({ where: { tenantId_siteId_id: { ...scope, id } },
      include: { balances: { orderBy: [{ locationId: 'asc' }, { bucket: 'asc' }] }, entries: { orderBy: [{ recordedAt: 'asc' }, { id: 'asc' }] } } });
    if (!row) return null;
    const batch: StockBatchSnapshot = { id: row.id, scope: { tenantId: row.tenantId, siteId: row.siteId },
      product: { productId: row.productId, presentationId: row.presentationId, presentationVersion: row.presentationVersion },
      batch: { id: row.id, code: row.code as unknown as StockBatchSnapshot['batch']['code'], expiry: row.expiry as unknown as StockBatchSnapshot['batch']['expiry'] },
      receiptId: row.receiptId, lineId: row.lineId, unit: row.unit as StockBatchSnapshot['unit'], basis: row.basis as StockBatchSnapshot['basis'],
      resolution: row.resolution.toString(), version: row.version, recordedAt: row.recordedAt.toISOString() };
    return { batch, balances: row.balances.map(balance => { const amount = balance.amount.toString(), signed = scaledDecimal(amount);
      return { batchId: row.id, locationId: balance.locationId, bucket: balance.bucket as 'usable' | 'quarantined', amount, unit: batch.unit, basis: batch.basis,
        deficit: signed < 0n ? fromScaled(-signed) : '0' }; }), entries: row.entries.map(entry => entry.snapshot as unknown as StockLedgerEntry) };
  }

  async readBatch(batchId: string, requested: Scope): Promise<StockBatchView | null> {
    // All projection/history queries share one committed snapshot.
    return this.db.$transaction(tx => this.view(tx, batchId, requested), { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead, timeout: 5000 });
  }

  async outcome(key: StockOperationKey): Promise<StockOutcome> {
    const row = await this.db.stockOperation.findUnique({ where: { tenantId_siteId_actorId_action_operationId: keyColumns(key) } });
    return row ? row.outcome as unknown as StockOutcome : { state: 'not_found', operationId: key.operationId };
  }

  async execute(command: StockCommand, auth: StockAuthorization, canonicalIntent: string, recordedAt: string, decide: (state: StockTransactionState) => StockDecision): Promise<StockOutcome> {
    const receipt = 'batch' in command.payload ? command.payload : null;
    const transfer = 'batchId' in command.payload ? command.payload : null;
    const action = receipt ? 'inventory.receipt.post' as const : 'inventory.transfer' as const;
    const key = { ...command.scope, actorId: auth.actor.userId, action, operationId: command.operationId };
    const hash = createHash('sha256').update(canonicalIntent).digest('hex');
    const id = receipt ? receipt.batch.id : transfer!.batchId;
    for (let attempt = 0; ; attempt++) {
      try {
        return await this.db.$transaction(async tx => {
          await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${`stock-operation:${key.tenantId}:${key.siteId}:${key.actorId}:${key.action}:${key.operationId}`},0))`;
          const prior = await tx.stockOperation.findUnique({ where: { tenantId_siteId_actorId_action_operationId: key } });
          if (prior) {
            if (prior.intentHash !== hash) throw new StockRepositoryError('IDEMPOTENCY_MISMATCH');
            return prior.outcome as unknown as StockOutcome;
          }
          if (receipt) await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${`stock-receipt-line:${key.tenantId}:${key.siteId}:${receipt.receiptId}:${receipt.lineId}`},0))`;
          await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${batchLock(command.scope, id)},0))`;
          await tx.$queryRaw`SELECT "locationId" FROM "StockBalance" WHERE "tenantId"=${key.tenantId}::uuid AND "siteId"=${key.siteId}::uuid AND "batchId"=${id}::uuid ORDER BY "locationId","bucket" FOR UPDATE`;
          const requestedLocations = receipt ? [receipt.locationId] : [transfer!.sourceLocationId, transfer!.destinationLocationId];
          const validLocations: string[] = [];
          for (const locationId of [...new Set(requestedLocations)].sort()) {
            // Shared row locks prevent deactivation/removal through commit without
            // serializing independent batches behind a site-wide exclusive lock.
            const locations = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM "ReceiptLocation" WHERE id=${locationId}::uuid AND "tenantId"=${key.tenantId}::uuid AND "siteId"=${key.siteId}::uuid AND "isActive"=true AND "deletedAt" IS NULL FOR SHARE`;
            if (locations.length) validLocations.push(locationId);
          }
          const current = await this.view(tx, id, command.scope);
          const reference = receipt?.product ?? current?.batch.product;
          let validProduct = false;
          if (reference) {
            await tx.$queryRaw`SELECT id FROM "CatalogueProduct" WHERE id=${reference.productId}::uuid AND "tenantId"=${key.tenantId}::uuid AND "siteId"=${key.siteId}::uuid FOR SHARE`;
            await tx.$queryRaw`SELECT id FROM "ProductPresentation" WHERE id=${reference.presentationId}::uuid AND "tenantId"=${key.tenantId}::uuid AND "siteId"=${key.siteId}::uuid FOR SHARE`;
            validProduct = !!await tx.productPresentation.findFirst({ where: { ...command.scope, id: reference.presentationId, productId: reference.productId,
              // Receipt validates the selected current version. Transfer retains
              // original batch attribution while rechecking current activity.
              ...(receipt ? { version: reference.presentationVersion } : {}), isActive: true, product: { isActive: true } } });
          }
          const receiptLineExists = receipt ? !!await tx.stockBatch.findUnique({ where: { tenantId_siteId_receiptId_lineId: { ...command.scope, receiptId: receipt.receiptId, lineId: receipt.lineId } } }) : false;
          const decision = decide({ batch: current, validProduct, validLocations, receiptLineExists });
          const outcome: StockOutcome = decision.state === 'rejected'
            ? { state: 'rejected', operationId: command.operationId, error: decision.error, recordedAt }
            : { state: 'completed', operationId: command.operationId, result: decision.result, committedAt: recordedAt };
          if (decision.state === 'completed') {
            const batch = decision.batch;
            if (!current) {
              await tx.stockBatch.create({ data: { id: batch.id, ...batch.scope, productId: batch.product.productId, presentationId: batch.product.presentationId,
                presentationVersion: batch.product.presentationVersion, receiptId: batch.receiptId, lineId: batch.lineId, code: json(batch.batch.code), expiry: json(batch.batch.expiry),
                unit: batch.unit, basis: batch.basis, resolution: batch.resolution, version: batch.version, recordedAt: new Date(batch.recordedAt) } });
            } else {
              const changed = await tx.stockBatch.updateMany({ where: { ...command.scope, id, version: current.batch.version }, data: { version: batch.version } });
              if (changed.count !== 1) throw new Error('Locked stock version changed unexpectedly.');
            }
            for (const balance of [...decision.balances].sort((a, b) => a.locationId.localeCompare(b.locationId) || a.bucket.localeCompare(b.bucket))) {
              const balanceKey = { ...command.scope, batchId: balance.batchId, locationId: balance.locationId, bucket: balance.bucket };
              await tx.stockBalance.upsert({ where: { tenantId_siteId_batchId_locationId_bucket: balanceKey }, create: { ...balanceKey, amount: balance.amount }, update: { amount: balance.amount } });
            }
            for (const entry of decision.entries) await tx.stockLedgerEntry.create({ data: { id: entry.id, ...entry.scope, batchId: entry.batchId, locationId: entry.locationId,
              actorId: entry.actor.userId, action, operationId: entry.operationId, kind: entry.kind, direction: entry.direction, bucket: entry.bucket,
              amount: entry.quantity.amount, unit: entry.quantity.unit, basis: entry.quantity.basis, resolution: entry.quantity.resolution, reason: entry.reason,
              actorName: entry.actor.nameAtAction, recordedAt: new Date(entry.recordedAt), snapshot: json(entry) } });
          }
          // Deferred FK permits outcome-last. Failure here rolls back every stock
          // write; neither an effect nor a successful outcome can escape alone.
          await tx.stockOperation.create({ data: { ...key, intentHash: hash, command: json(command), outcome: json(outcome), actorName: auth.actor.nameAtAction,
            sessionId: auth.sessionId, correlationId: auth.correlationId, recordedAt: new Date(recordedAt) } });
          return outcome;
        }, { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted, timeout: 10000 });
      } catch (failure) {
        if (attempt < 2 && retryable(failure)) continue;
        throw failure;
      }
    }
  }
}
