import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { postReceiptStock, transferStock, stockOperationIdentity, stockOperationKey, stockBatchQuery } from '../packages/domain-values/dist/index.js';

const scope = () => ({ tenantId: randomUUID(), siteId: randomUUID() });
const unknown = { state: 'unknown', reason: 'Not observed' };
const quantity = amount => ({ amount, unit: 'g', basis: 'as_received', resolution: '0.1' });
const receipt = () => ({ schemaVersion: 1, operationId: randomUUID(), scope: scope(), expectedVersion: 0, payload: {
  receiptId: randomUUID(), lineId: randomUUID(), batch: { id: randomUUID(), code: unknown, expiry: unknown },
  product: { productId: randomUUID(), presentationId: randomUUID(), presentationVersion: 1 }, locationId: randomUUID(),
  accepted: quantity('0.1'), quarantined: quantity('0.2'), reason: 'Synthetic authorized posting'
} });
const transfer = () => ({ schemaVersion: 1, operationId: randomUUID(), scope: scope(), expectedVersion: 1, payload: {
  batchId: randomUUID(), sourceLocationId: randomUUID(), destinationLocationId: randomUUID(), quantity: quantity('0.1'), reason: 'Synthetic transfer'
} });
const rejects = action => assert.throws(action, error => Boolean(error.issue));

test('stock receipt contract preserves exact amounts, presentation and unknown metadata without approving eligibility', () => {
  const command = receipt();
  assert.deepEqual(postReceiptStock(command), command);
  assert.deepEqual(postReceiptStock(command).payload.batch.expiry, unknown);
  const blocked = receipt(); blocked.payload.accepted.amount = '0';
  assert.equal(postReceiptStock(blocked).payload.quarantined.amount, '0.2');
  for (const field of ['actor', 'recordedAt', 'isEligible', 'balance']) rejects(() => postReceiptStock({ ...command, [field]: 'forged' }));
  for (const amount of ['0.0000000001', '1e3', '-1', '0.10']) {
    const invalid = receipt(); invalid.payload.accepted.amount = amount; rejects(() => postReceiptStock(invalid));
  }
  for (const mutate of [input => { input.payload.quarantined.unit = 'ml'; }, input => { input.payload.accepted.basis = 'raw_net'; }, input => { input.payload.accepted.amount = input.payload.quarantined.amount = '0'; }, input => { input.payload.product.presentationVersion = 0; }, input => { input.payload.batch.expiry = { state: 'known', quality: 'imported', sourceRef: 'label', value: { kind: 'use_by', date: '2026-02-30', sourceRef: 'label' } }; }]) {
    const invalid = receipt(); mutate(invalid); rejects(() => postReceiptStock(invalid));
  }
});

test('stock transfer contract requires positive exact quantity, distinct locations and bounded version', () => {
  const command = transfer(); assert.deepEqual(transferStock(command), command);
  for (const mutate of [input => { input.payload.quantity.amount = '0'; }, input => { input.payload.destinationLocationId = input.payload.sourceLocationId; }, input => { input.expectedVersion = 0; }, input => { input.expectedVersion = 2147483646; }, input => { input.payload.quantity.unit = 'each'; }, input => { input.payload.reason = ''; }]) {
    const invalid = transfer(); mutate(invalid); rejects(() => transferStock(invalid));
  }
  const exact = transfer(); exact.payload.quantity.amount = '999999999999999.999999999';
  assert.equal(transferStock(exact).payload.quantity.amount, '999999999999999.999999999');
});

test('stock identity canonicalizes parsed UUIDs/object order but preserves actor, scope, version and full reviewed payload', () => {
  const command = receipt(), actor = randomUUID();
  const first = stockOperationIdentity(command, actor, 'inventory.receipt.post');
  const reordered = Object.fromEntries(Object.entries(command).reverse()); reordered.operationId = reordered.operationId.toUpperCase();
  assert.deepEqual(stockOperationIdentity(reordered, actor.toUpperCase(), 'inventory.receipt.post'), first);
  const nextId = structuredClone(command); nextId.operationId = randomUUID();
  assert.equal(stockOperationIdentity(nextId, actor, 'inventory.receipt.post').canonicalIntent, first.canonicalIntent);
  assert.ok(!first.canonicalIntent.includes(command.operationId));
  assert.ok(!first.canonicalIntent.includes('sessionId') && !first.canonicalIntent.includes('correlationId'));
  for (const mutate of [input => { input.expectedVersion = 1; }, input => { input.payload.reason = 'Different intent'; }, input => { input.payload.product.presentationVersion = 2; }, input => { input.payload.quarantined.amount = '0.3'; }, input => { input.scope.siteId = randomUUID(); }]) {
    const changed = structuredClone(command); mutate(changed);
    assert.notEqual(stockOperationIdentity(changed, actor, 'inventory.receipt.post').canonicalIntent, first.canonicalIntent);
  }
  assert.notEqual(stockOperationIdentity(command, randomUUID(), 'inventory.receipt.post').canonicalIntent, first.canonicalIntent);
  rejects(() => stockOperationIdentity(command, actor, 'receipt.confirm'));
  rejects(() => stockOperationIdentity({ ...command, correlationId: randomUUID() }, actor, 'inventory.receipt.post'));
});

test('stock query and outcome key parsers preserve explicit scope and original identity without accepting forged authority', () => {
  const command = transfer(), actorId = randomUUID();
  const key = { scope: command.scope, actorId, action: 'inventory.transfer', operationId: command.operationId };
  assert.deepEqual(stockOperationKey(key), key);
  assert.deepEqual(stockBatchQuery({ scope: command.scope, batchId: command.payload.batchId }), { scope: command.scope, batchId: command.payload.batchId });
  rejects(() => stockOperationKey({ ...key, sessionId: randomUUID() }));
  rejects(() => stockOperationKey({ ...key, action: 'receipt.confirm' }));
  rejects(() => stockBatchQuery({ batchId: command.payload.batchId }));
});
