import type { PostReceiptStock, Scope, StockAuthorization, StockBatchView, StockOperationKey, StockOutcome, TransferStock } from '@apptit/contracts';

export type StockCommand = PostReceiptStock | TransferStock;
import type { StockDecision, StockTransactionState } from '../domain/stock.js';
export type { StockDecision, StockTransactionState } from '../domain/stock.js';
/** Kitchen persistence authority: replay/lock/read/decide/effects/audit/outcome in
 * one transaction. Implementation must preserve the identity across bounded retries. */
export interface StockRepository {
  execute(command: StockCommand, auth: StockAuthorization, canonicalIntent: string, recordedAt: string, decide: (state: StockTransactionState) => StockDecision): Promise<StockOutcome>;
  readBatch(batchId: string, requested: Scope): Promise<StockBatchView | null>;
  outcome(key: StockOperationKey): Promise<StockOutcome>;
}
export class StockRepositoryError extends Error {
  constructor(public readonly code: 'IDEMPOTENCY_MISMATCH') { super(code); }
}
