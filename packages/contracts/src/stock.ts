import type { ActorSnapshot, ApplicationError, Decimal, Instant, Quantity, Scope, Unit, QuantityBasis } from './quantity-draft.js';
import type { ReceivedBatchDraft, ReceiptLedgerEntry, ReceiptProductIdentity } from './receiving.js';

/** Internal foundation only. No public adapter or Identity grant is enabled by this contract. */
export type StockAction = 'inventory.receipt.post' | 'inventory.transfer';
export type StockCapability = 'receipt.confirm' | 'inventory.transfer' | 'inventory.read';
/** Constructed by a fresh trusted authorization adapter, never deserialized from client authority. */
export interface StockAuthorization {
  scope: Scope;
  actor: ActorSnapshot;
  sessionId: string;
  capabilities: readonly StockCapability[];
  authorizedAt: Instant;
  membershipVersion: number;
  correlationId: string;
}
export interface PostReceiptStock {
  schemaVersion: 1;
  operationId: string;
  scope: Scope;
  expectedVersion: number;
  payload: {
    receiptId: string;
    lineId: string;
    batch: ReceivedBatchDraft;
    product: ReceiptProductIdentity;
    locationId: string;
    accepted: Quantity;
    quarantined: Quantity;
    reason: string;
  };
}
export interface TransferStock {
  schemaVersion: 1;
  operationId: string;
  scope: Scope;
  expectedVersion: number;
  payload: { batchId: string; sourceLocationId: string; destinationLocationId: string; quantity: Quantity; reason: string };
}
export type StockCommand = PostReceiptStock | TransferStock;
export interface StockOperationKey { scope: Scope; actorId: string; action: StockAction; operationId: string }
export interface StockOperationIdentity { key: StockOperationKey; canonicalIntent: string }
export interface StockPostingResult { batchId: string; version: number; entryIds: readonly string[] }
export interface StockError extends Omit<ApplicationError, 'code'> {
  code: ApplicationError['code'] | 'IDEMPOTENCY_MISMATCH' | 'OUTCOME_UNCERTAIN' | 'BATCH_CONFLICT' | 'INVALID_REFERENCE' | 'INVALID_DESTINATION' | 'INSUFFICIENT_STOCK' | 'QUANTITY_MISMATCH';
}
export type StockResult<T> = { ok: true; value: T } | { ok: false; error: StockError };
/** not_found is not proof of failure: an in-flight transaction may still commit. Retry only original ID/payload. */
export type StockOutcome =
  | { state: 'not_found'; operationId: string }
  | { state: 'completed'; operationId: string; result: StockPostingResult; committedAt: Instant }
  | { state: 'rejected'; operationId: string; error: StockError; recordedAt: Instant };
export type StockBucket = 'usable' | 'quarantined';
export interface StockBatchSnapshot {
  id: string;
  scope: Scope;
  product: ReceiptProductIdentity;
  batch: ReceivedBatchDraft;
  receiptId: string;
  lineId: string;
  unit: Unit;
  basis: QuantityBasis;
  resolution: Decimal;
  version: number;
  recordedAt: Instant;
}
export interface StockBalance {
  batchId: string;
  locationId: string;
  bucket: StockBucket;
  /** Signed recorded amount; never clamp negative deficits or parse it as nonnegative Quantity. */
  amount: Decimal;
  unit: Unit;
  basis: QuantityBasis;
  /** Positive absolute deficit when amount is negative; otherwise canonical zero. */
  deficit: Decimal;
}
export type StockLedgerEntry =
  | (ReceiptLedgerEntry & { readonly reason: string; readonly bucket: StockBucket; readonly version: number })
  | {
    readonly id: string;
    readonly scope: Readonly<Scope>;
    readonly operationId: string;
    readonly batchId: string;
    readonly product: Readonly<ReceiptProductIdentity>;
    readonly locationId: string;
    readonly kind: 'inventory.transfer';
    readonly direction: 'debit' | 'credit';
    readonly quantity: Readonly<Quantity>;
    readonly actor: Readonly<ActorSnapshot>;
    readonly recordedAt: Instant;
    readonly reason: string;
    readonly bucket: 'usable';
    readonly version: number;
  };
export interface StockBatchView { batch: StockBatchSnapshot; balances: readonly StockBalance[]; entries: readonly StockLedgerEntry[] }
export interface StockBatchQuery { scope: Scope; batchId: string }
export interface StockCommandPort {
  postReceipt(command: PostReceiptStock, auth: StockAuthorization): Promise<StockResult<StockOutcome>>;
  transfer(command: TransferStock, auth: StockAuthorization): Promise<StockResult<StockOutcome>>;
  readBatch(query: StockBatchQuery, auth: StockAuthorization): Promise<StockResult<StockBatchView>>;
  outcome(key: StockOperationKey, auth: StockAuthorization): Promise<StockResult<StockOutcome>>;
}
