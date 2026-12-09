import type { PostReceiptStock, StockAction, StockBatchQuery, StockOperationIdentity, StockOperationKey, TransferStock } from '@apptit/contracts';
import { datum, expiry, invalid, object, quantity, scope, scaledDecimal, text, uuid } from './index.js';
import { receiptProductIdentity } from './receiving.js';

function version(input: unknown, min: number): number {
  if (!Number.isInteger(input) || (input as number) < min || (input as number) > 2147483645) invalid('expectedVersion', 'INVALID_VERSION', 'A bounded nonnegative integer version is required.');
  return input as number;
}
function envelope(input: unknown, minVersion: number) {
  const value = object(input, ['schemaVersion', 'operationId', 'scope', 'expectedVersion', 'payload'], 'command');
  if (value['schemaVersion'] !== 1) invalid('schemaVersion', 'INVALID_SCHEMA', 'Schema version 1 is required.');
  return { schemaVersion: 1 as const, operationId: uuid(value['operationId'], 'operationId'), scope: scope(value['scope']), expectedVersion: version(value['expectedVersion'], minVersion), payload: value['payload'] };
}
/** Low-level posting instruction, not receipt confirmation or eligibility approval. */
export function postReceiptStock(input: unknown): PostReceiptStock {
  const command = envelope(input, 0);
  const value = object(command.payload, ['receiptId', 'lineId', 'batch', 'product', 'locationId', 'accepted', 'quarantined', 'reason'], 'payload');
  const batch = object(value['batch'], ['id', 'code', 'expiry'], 'payload.batch');
  const accepted = quantity(value['accepted'], 'payload.accepted');
  const quarantined = quantity(value['quarantined'], 'payload.quarantined');
  if (accepted.basis !== 'as_received' || quarantined.basis !== 'as_received') invalid('payload', 'INVALID_BASIS', 'Receipt stock uses the as_received basis.');
  if (accepted.unit !== quarantined.unit) invalid('payload.quarantined.unit', 'INCOMPATIBLE_QUANTITY', 'Receipt allocations must use the same unit and basis.');
  if (scaledDecimal(accepted.amount) + scaledDecimal(quarantined.amount) <= 0n) invalid('payload', 'EMPTY_POSTING', 'A posting must contain a positive stock credit.');
  return { ...command, payload: {
    receiptId: uuid(value['receiptId'], 'payload.receiptId'), lineId: uuid(value['lineId'], 'payload.lineId'),
    batch: { id: uuid(batch['id'], 'payload.batch.id'), code: datum(batch['code'], (item, field) => text(item, field, 100), 'payload.batch.code'), expiry: datum(batch['expiry'], expiry, 'payload.batch.expiry') },
    product: receiptProductIdentity(value['product'], 'payload.product'), locationId: uuid(value['locationId'], 'payload.locationId'), accepted, quarantined, reason: text(value['reason'], 'payload.reason')
  } };
}
export function transferStock(input: unknown): TransferStock {
  const command = envelope(input, 1);
  const value = object(command.payload, ['batchId', 'sourceLocationId', 'destinationLocationId', 'quantity', 'reason'], 'payload');
  const amount = quantity(value['quantity'], 'payload.quantity');
  if (scaledDecimal(amount.amount) <= 0n) invalid('payload.quantity.amount', 'NONPOSITIVE_QUANTITY', 'A transfer requires a positive quantity.');
  const sourceLocationId = uuid(value['sourceLocationId'], 'payload.sourceLocationId');
  const destinationLocationId = uuid(value['destinationLocationId'], 'payload.destinationLocationId');
  if (sourceLocationId === destinationLocationId) invalid('payload.destinationLocationId', 'SAME_LOCATION', 'A transfer requires distinct locations.');
  return { ...command, payload: { batchId: uuid(value['batchId'], 'payload.batchId'), sourceLocationId, destinationLocationId, quantity: amount, reason: text(value['reason'], 'payload.reason') } };
}
export function stockBatchQuery(input: unknown): StockBatchQuery {
  const value = object(input, ['scope', 'batchId'], 'query');
  return { scope: scope(value['scope']), batchId: uuid(value['batchId'], 'batchId') };
}
function action(input: unknown): StockAction {
  if (input !== 'inventory.receipt.post' && input !== 'inventory.transfer') invalid('action', 'INVALID_ACTION', 'An explicit stock foundation action is required.');
  return input;
}
export function stockOperationKey(input: unknown): StockOperationKey {
  const value = object(input, ['scope', 'actorId', 'action', 'operationId'], 'operation');
  return { scope: scope(value['scope']), actorId: uuid(value['actorId'], 'actorId'), action: action(value['action']), operationId: uuid(value['operationId'], 'operationId') };
}
function canonical(value: unknown): string {
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  if (value !== null && typeof value === 'object') return '{' + Object.entries(value).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([key, item]) => JSON.stringify(key) + ':' + canonical(item)).join(',') + '}';
  const serialized = JSON.stringify(value);
  if (serialized === undefined) invalid('operation', 'INVALID_INTENT', 'Canonical operation contains an unsupported value.');
  return serialized;
}
export function stockOperationIdentity(input: unknown, actor: unknown, requestedAction: StockAction): StockOperationIdentity {
  const parsedAction = action(requestedAction);
  const command = parsedAction === 'inventory.receipt.post' ? postReceiptStock(input) : transferStock(input);
  const actorId = uuid(actor, 'actorId');
  return {
    key: { scope: command.scope, actorId, action: parsedAction, operationId: command.operationId },
    canonicalIntent: canonical({ schemaVersion: command.schemaVersion, action: parsedAction, scope: command.scope, actorId, expectedVersion: command.expectedVersion, payload: command.payload })
  };
}
