import { randomUUID } from 'node:crypto';
import type { Scope, StockAction, StockAuthorization, StockBatchView, StockCapability, StockOutcome, StockResult } from '@apptit/contracts';
import { instant, invalid, postReceiptStock, scope, stockBatchQuery, stockOperationIdentity, stockOperationKey, text, transferStock, uuid, validate } from '@apptit/domain-values';
import { decideReceipt, decideTransfer, stockError } from '../domain/stock.js';
import { StockRepositoryError } from './stock.repository.js';
import type { StockRepository } from './stock.repository.js';

const sameScope = (left: Scope, right: Scope) => left.tenantId === right.tenantId && left.siteId === right.siteId;
function failure<T>(code: Parameters<typeof stockError>[0]): StockResult<T> { return { ok: false, error: stockError(code) }; }
/** Executable internal foundation only. Future authenticated adapters must derive
 * current identity/site/capabilities; no client-supplied context grants authority. */
export class StockApplication {
  constructor(private readonly repository: StockRepository, private readonly clock: () => Date = () => new Date(), private readonly id: () => string = randomUUID) {}
  private authorize(context: StockAuthorization | undefined, capability: StockCapability): StockResult<StockAuthorization> {
    if (!context) return failure('UNAUTHENTICATED');
    if (!Array.isArray(context.capabilities) || !context.capabilities.includes(capability)) return failure('FORBIDDEN');
    return validate(() => {
      if (!Number.isSafeInteger(context.membershipVersion) || context.membershipVersion < 1) invalid('membershipVersion', 'INVALID_VERSION', 'A current authorization membership version is required.');
      return { scope: scope(context.scope), actor: { userId: uuid(context.actor?.userId, 'actor.userId'), nameAtAction: text(context.actor?.nameAtAction, 'actor.nameAtAction', 200) }, sessionId: uuid(context.sessionId, 'sessionId'), correlationId: uuid(context.correlationId, 'correlationId'), authorizedAt: instant(context.authorizedAt, 'authorizedAt'), membershipVersion: context.membershipVersion, capabilities: context.capabilities };
    });
  }
  async postReceipt(input: unknown, context?: StockAuthorization): Promise<StockResult<StockOutcome>> {
    const auth = this.authorize(context, 'receipt.confirm');
    if (!auth.ok) return auth;
    const parsed = validate(() => postReceiptStock(input));
    if (!parsed.ok) return parsed;
    const command = parsed.value;
    if (!sameScope(command.scope, auth.value.scope)) return failure('FORBIDDEN');
    const recordedAt = instant(this.clock().toISOString(), 'recordedAt');
    try {
      const intent = stockOperationIdentity(command, auth.value.actor.userId, 'inventory.receipt.post');
      const outcome = await this.repository.execute(command, auth.value, intent.canonicalIntent, recordedAt, state => decideReceipt(command, auth.value, state, recordedAt, this.id));
      return { ok: true, value: outcome };
    } catch (error) {
      return failure(error instanceof StockRepositoryError ? error.code : 'OUTCOME_UNCERTAIN');
    }
  }
  async transfer(input: unknown, context?: StockAuthorization): Promise<StockResult<StockOutcome>> {
    const auth = this.authorize(context, 'inventory.transfer');
    if (!auth.ok) return auth;
    const parsed = validate(() => transferStock(input));
    if (!parsed.ok) return parsed;
    const command = parsed.value;
    if (!sameScope(command.scope, auth.value.scope)) return failure('FORBIDDEN');
    const recordedAt = instant(this.clock().toISOString(), 'recordedAt');
    try {
      const intent = stockOperationIdentity(command, auth.value.actor.userId, 'inventory.transfer');
      const outcome = await this.repository.execute(command, auth.value, intent.canonicalIntent, recordedAt, state => decideTransfer(command, auth.value, state, recordedAt, this.id));
      return { ok: true, value: outcome };
    } catch (error) {
      return failure(error instanceof StockRepositoryError ? error.code : 'OUTCOME_UNCERTAIN');
    }
  }
  async readBatch(input: unknown, context?: StockAuthorization): Promise<StockResult<StockBatchView>> {
    const auth = this.authorize(context, 'inventory.read');
    if (!auth.ok) return auth;
    const parsed = validate(() => stockBatchQuery(input));
    if (!parsed.ok) return parsed;
    if (!sameScope(parsed.value.scope, auth.value.scope)) return failure('FORBIDDEN');
    try {
      const batch = await this.repository.readBatch(parsed.value.batchId, auth.value.scope);
      return batch ? { ok: true, value: batch } : failure('NOT_FOUND');
    } catch { return failure('DEPENDENCY_UNAVAILABLE'); }
  }
  async outcome(input: unknown, context?: StockAuthorization): Promise<StockResult<StockOutcome>> {
    const parsed = validate(() => stockOperationKey(input));
    if (!parsed.ok) return parsed;
    const capability: Record<StockAction, StockCapability> = { 'inventory.receipt.post': 'receipt.confirm', 'inventory.transfer': 'inventory.transfer' };
    const auth = this.authorize(context, capability[parsed.value.action]);
    if (!auth.ok) return auth;
    if (!sameScope(parsed.value.scope, auth.value.scope) || parsed.value.actorId !== auth.value.actor.userId) return failure('FORBIDDEN');
    try { return { ok: true, value: await this.repository.outcome(parsed.value) }; }
    catch { return failure('OUTCOME_UNCERTAIN'); }
  }
}
