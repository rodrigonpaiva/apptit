import type { PostReceiptStock, StockAuthorization, StockBalance, StockBatchSnapshot, StockError, StockLedgerEntry, StockBatchView, StockPostingResult, TransferStock } from '@apptit/contracts';
import { fromScaled, InputError, scaledDecimal } from '@apptit/domain-values';

/** Locked, tenant/site scoped state supplied by the owning transaction authority. */
export interface StockTransactionState {
  batch: StockBatchView | null;
  validProduct: boolean;
  validLocations: readonly string[];
  receiptLineExists: boolean;
}
export type StockDecision =
  | { state: 'rejected'; error: StockError }
  | { state: 'completed'; batch: StockBatchSnapshot; entries: readonly StockLedgerEntry[]; balances: readonly StockBalance[]; result: StockPostingResult };


export function stockError(code: StockError['code']): StockError {
  const messages: Record<StockError['code'], string> = {
    INVALID_INPUT: 'Input requires correction.', UNAUTHENTICATED: 'Authenticated server context is required.',
    FORBIDDEN: 'Access denied.', NOT_FOUND: 'Stock batch not found.', VERSION_CONFLICT: 'Stock changed; reload and review the current version.',
    DEPENDENCY_UNAVAILABLE: 'Stock persistence is unavailable.', INTERNAL_ERROR: 'Stock operation could not be completed.',
    IDEMPOTENCY_MISMATCH: 'Operation identity was already used with a different intent.', OUTCOME_UNCERTAIN: 'No outcome is confirmed. Recover or retry the original operation identity and payload.',
    BATCH_CONFLICT: 'The batch or receipt line was already posted.', INVALID_REFERENCE: 'A current scoped product and presentation reference is required.',
    INVALID_DESTINATION: 'Active locations in the authorized site are required.', INSUFFICIENT_STOCK: 'Recorded usable availability is insufficient.',
    QUANTITY_MISMATCH: 'Transfer unit and basis must match the recorded batch.',
  };
  return { code, message: messages[code], retry: code === 'UNAUTHENTICATED' ? 'after_reauthentication' : code === 'OUTCOME_UNCERTAIN' ? 'same_operation' : code === 'VERSION_CONFLICT' || code === 'INVALID_INPUT' ? 'after_review' : 'never', issues: [] };
}
const reject = (code: StockError['code']): StockDecision => ({ state: 'rejected', error: stockError(code) });
function balance(batch: StockBatchSnapshot, locationId: string, bucket: StockBalance['bucket'], amount: bigint): StockBalance {
  return { batchId: batch.id, locationId, bucket, amount: fromScaled(amount), unit: batch.unit, basis: batch.basis, deficit: amount < 0n ? fromScaled(-amount) : '0' };
}
/** Pure decision over already locked/scoped authoritative state. No eligibility or
 * conversion is inferred from dates, package descriptions, or unknown metadata. */
export function decideReceipt(command: PostReceiptStock, auth: StockAuthorization, state: StockTransactionState, recordedAt: string, id: () => string): StockDecision {
  if (command.expectedVersion !== 0) return reject('VERSION_CONFLICT');
  if (!state.validProduct) return reject('INVALID_REFERENCE');
  if (!state.validLocations.includes(command.payload.locationId)) return reject('INVALID_DESTINATION');
  if (state.batch || state.receiptLineExists) return reject('BATCH_CONFLICT');
  const payload = command.payload;
  const batch: StockBatchSnapshot = { id: payload.batch.id, scope: command.scope, product: payload.product, batch: payload.batch, receiptId: payload.receiptId, lineId: payload.lineId, unit: payload.accepted.unit, basis: payload.accepted.basis, resolution: payload.accepted.resolution, version: 1, recordedAt };
  const entries: StockLedgerEntry[] = [], balances: StockBalance[] = [];
  for (const bucket of ['usable', 'quarantined'] as const) {
    const quantity = bucket === 'usable' ? payload.accepted : payload.quarantined;
    if (scaledDecimal(quantity.amount) === 0n) continue;
    entries.push({ id: id(), scope: command.scope, operationId: command.operationId, receiptId: payload.receiptId, lineId: payload.lineId, batchId: batch.id, product: payload.product, locationId: payload.locationId, kind: bucket === 'usable' ? 'receipt.accepted' : 'receipt.quarantined', direction: 'credit', quantity, actor: auth.actor, recordedAt, reason: payload.reason, bucket, version: 1 });
    balances.push(balance(batch, payload.locationId, bucket, scaledDecimal(quantity.amount)));
  }
  return { state: 'completed', batch, entries, balances, result: { batchId: batch.id, version: 1, entryIds: entries.map(entry => entry.id) } };
}
export function decideTransfer(command: TransferStock, auth: StockAuthorization, state: StockTransactionState, recordedAt: string, id: () => string): StockDecision {
  if (!state.batch) return reject('NOT_FOUND');
  const before = state.batch, payload = command.payload;
  if (before.batch.version !== command.expectedVersion) return reject('VERSION_CONFLICT');
  if (!state.validProduct) return reject('INVALID_REFERENCE');
  if (![payload.sourceLocationId, payload.destinationLocationId].every(location => state.validLocations.includes(location))) return reject('INVALID_DESTINATION');
  if (payload.quantity.unit !== before.batch.unit || payload.quantity.basis !== before.batch.basis) return reject('QUANTITY_MISMATCH');
  const source = before.balances.find(value => value.locationId === payload.sourceLocationId && value.bucket === 'usable');
  const destination = before.balances.find(value => value.locationId === payload.destinationLocationId && value.bucket === 'usable');
  const amount = scaledDecimal(payload.quantity.amount), available = scaledDecimal(source?.amount ?? '0');
  if (available < amount) return reject('INSUFFICIENT_STOCK');
  try {
    const batch = { ...before.batch, version: before.batch.version + 1 };
    const balances = [balance(batch, payload.sourceLocationId, 'usable', available - amount), balance(batch, payload.destinationLocationId, 'usable', scaledDecimal(destination?.amount ?? '0') + amount)];
    const entries: StockLedgerEntry[] = (['debit', 'credit'] as const).map(direction => ({ id: id(), scope: command.scope, operationId: command.operationId, batchId: batch.id, product: batch.product, locationId: direction === 'debit' ? payload.sourceLocationId : payload.destinationLocationId, kind: 'inventory.transfer', direction, quantity: payload.quantity, actor: auth.actor, recordedAt, reason: payload.reason, bucket: 'usable', version: batch.version }));
    return { state: 'completed', batch, entries, balances, result: { batchId: batch.id, version: batch.version, entryIds: entries.map(entry => entry.id) } };
  } catch (failure) {
    if (failure instanceof InputError) return reject('INVALID_INPUT');
    throw failure;
  }
}
