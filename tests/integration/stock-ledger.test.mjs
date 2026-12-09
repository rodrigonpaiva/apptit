import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import { PrismaClient } from '../../services/kitchen/dist/generated/prisma/client.js';
import { StockApplication } from '../../services/kitchen/dist/application/stock.application.js';
import { PrismaStockRepository } from '../../services/kitchen/dist/infra/prisma/prisma-stock.repository.js';
import { readConfig } from '../../packages/runtime/dist/index.js';
import { scaledDecimal } from '../../packages/domain-values/dist/index.js';
const require = createRequire(new URL('../../services/kitchen/package.json', import.meta.url));
const { PrismaPg } = require('@prisma/adapter-pg');
const connect = () => new PrismaClient({ adapter: new PrismaPg({ connectionString: readConfig('kitchen').databaseUrl, connectionTimeoutMillis: 3000 }) });
const appFor = db => new StockApplication(new PrismaStockRepository(db));
const unknown = { state: 'unknown', reason: 'Not observed in synthetic fixture' };
const quantity = amount => ({ amount, unit: 'g', basis: 'as_received', resolution: '0.001' });
const context = () => ({ scope: { tenantId: randomUUID(), siteId: randomUUID() }, actor: { userId: randomUUID(), nameAtAction: 'Synthetic stock operator' }, sessionId: randomUUID(), correlationId: randomUUID(), capabilities: ['receipt.confirm', 'inventory.transfer', 'inventory.read'], membershipVersion: 1, authorizedAt: new Date().toISOString() });
function value(result) { assert.equal(result.ok, true, JSON.stringify(result)); return result.value; }
function completed(result) { const outcome = value(result); assert.equal(outcome.state, 'completed', JSON.stringify(outcome)); return outcome.result; }
function rejected(result, code) { const outcome = value(result); assert.equal(outcome.state, 'rejected', JSON.stringify(outcome)); assert.equal(outcome.error.code, code); return outcome; }
async function fixture(db, accepted = '100.125', quarantined = '2.5') {
  const auth = context(), productId = randomUUID(), presentationId = randomUUID();
  await db.catalogueProduct.create({ data: { id: productId, ...auth.scope, name: 'Synthetic stock rice', presentation: '1 kg bag' } });
  await db.productPresentation.create({ data: { id: presentationId, ...auth.scope, productId, label: '1 kg bag' } });
  const source = await db.receiptLocation.create({ data: { id: randomUUID(), ...auth.scope, name: 'Synthetic reserve', category: 'dry' } });
  const destination = await db.receiptLocation.create({ data: { id: randomUUID(), ...auth.scope, name: 'Synthetic kitchen', category: 'dry' } });
  const command = { schemaVersion: 1, operationId: randomUUID(), scope: auth.scope, expectedVersion: 0, payload: { receiptId: randomUUID(), lineId: randomUUID(), batch: { id: randomUUID(), code: { state: 'known', quality: 'measured', sourceRef: 'synthetic/label', value: 'BATCH-STOCK' }, expiry: unknown }, product: { productId, presentationId, presentationVersion: 1 }, locationId: source.id, accepted: quantity(accepted), quarantined: quantity(quarantined), reason: 'Synthetic accepted receipt disposition' } };
  return { auth, command, source, destination, app: appFor(db) };
}
const transfer = (fixture, amount = '40.025', expectedVersion = 1) => ({ schemaVersion: 1, operationId: randomUUID(), scope: fixture.auth.scope, expectedVersion, payload: { batchId: fixture.command.payload.batch.id, sourceLocationId: fixture.source.id, destinationLocationId: fixture.destination.id, quantity: quantity(amount), reason: 'Synthetic move to kitchen' } });
const key = (fixture, command, action = 'inventory.receipt.post') => ({ scope: fixture.auth.scope, actorId: fixture.auth.actor.userId, action, operationId: command.operationId });

test('stock receipt and transfer retain attributable immutable history, exact balances and the site total', async () => {
  const db = connect();
  try {
    const f = await fixture(db), receipt = completed(await f.app.postReceipt(f.command, f.auth));
    assert.equal(receipt.version, 1); assert.equal(receipt.entryIds.length, 2);
    const before = value(await f.app.readBatch({ scope: f.auth.scope, batchId: receipt.batchId }, f.auth));
    assert.deepEqual(before.batch.product, f.command.payload.product);
    assert.deepEqual(before.batch.batch, f.command.payload.batch);
    assert.equal(before.balances.find(b => b.bucket === 'usable').amount, '100.125');
    assert.equal(before.balances.find(b => b.bucket === 'quarantined').amount, '2.5');
    for (const entry of before.entries) {
      assert.deepEqual(entry.scope, f.auth.scope); assert.deepEqual(entry.actor, f.auth.actor);
      assert.deepEqual(entry.product, f.command.payload.product); assert.equal(entry.locationId, f.source.id);
      assert.equal(entry.batchId, receipt.batchId); assert.equal(entry.reason, f.command.payload.reason);
      assert.equal(entry.quantity.unit, 'g'); assert.equal(entry.quantity.basis, 'as_received');
      assert.equal(entry.receiptId, f.command.payload.receiptId); assert.equal(entry.lineId, f.command.payload.lineId);
    }
    const move = transfer(f), result = completed(await f.app.transfer(move, f.auth));
    assert.equal(result.version, 2); assert.equal(result.entryIds.length, 2);
    const after = value(await f.app.readBatch({ scope: f.auth.scope, batchId: receipt.batchId }, f.auth));
    assert.equal(after.balances.find(b => b.bucket === 'usable' && b.locationId === f.source.id).amount, '60.1');
    assert.equal(after.balances.find(b => b.bucket === 'usable' && b.locationId === f.destination.id).amount, '40.025');
    assert.equal(after.balances.find(b => b.bucket === 'quarantined').amount, '2.5');
    assert.deepEqual(after.entries.filter(entry => receipt.entryIds.includes(entry.id)), before.entries);
    const movements = after.entries.filter(entry => result.entryIds.includes(entry.id));
    assert.deepEqual(movements.map(e => e.direction).sort(), ['credit', 'debit']);
    for (const entry of movements) {
      assert.deepEqual(entry.product, f.command.payload.product); assert.deepEqual(entry.actor, f.auth.actor);
      assert.equal(entry.quantity.amount, '40.025'); assert.equal(entry.reason, move.payload.reason);
    }
    const sum = await db.$queryRaw`SELECT sum(amount)::text AS total FROM "StockBalance" WHERE "tenantId"=${f.auth.scope.tenantId}::uuid AND "siteId"=${f.auth.scope.siteId}::uuid`;
    assert.equal(scaledDecimal(sum[0].total.includes('.') ? sum[0].total.replace(/0+$/, '').replace(/\.$/, '') : sum[0].total), scaledDecimal('102.625'));
    await assert.rejects(db.stockLedgerEntry.update({ where: { id: receipt.entryIds[0] }, data: { reason: 'Must remain original' } }));
    await assert.rejects(db.stockLedgerEntry.delete({ where: { id: receipt.entryIds[0] } }));
    const audit = await db.stockOperation.findFirst({ where: { ...f.auth.scope, operationId: f.command.operationId } });
    assert.equal(audit.actorId, f.auth.actor.userId); assert.equal(audit.actorName, f.auth.actor.nameAtAction);
    assert.equal(audit.sessionId, f.auth.sessionId); assert.equal(audit.correlationId, f.auth.correlationId);
    await assert.rejects(db.stockOperation.deleteMany({ where: f.auth.scope }));
  } finally { await db.$disconnect(); }
});

test('stock retries and lost acknowledgements recover the original durable outcome without reposting', async () => {
  const db = connect(), recovery = connect();
  try {
    const f = await fixture(db), lookup = key(f, f.command);
    assert.deepEqual(value(await f.app.outcome(lookup, f.auth)), { state: 'not_found', operationId: f.command.operationId });
    const lostAcknowledgement = new StockApplication(new class extends PrismaStockRepository {
      async execute(...args) { await super.execute(...args); throw new Error('Synthetic acknowledgement lost after database commit'); }
    }(db));
    const uncertain = await lostAcknowledgement.postReceipt(f.command, f.auth);
    assert.equal(uncertain.ok, false); assert.equal(uncertain.error.code, 'OUTCOME_UNCERTAIN');
    const restarted = appFor(recovery);
    const original = value(await restarted.outcome(lookup, f.auth));
    assert.equal(original.state, 'completed');
    assert.deepEqual(value(await restarted.postReceipt(f.command, { ...f.auth, sessionId: randomUUID(), correlationId: randomUUID() })), original);
    const movement = transfer(f), moved = value(await f.app.transfer(movement, f.auth));
    assert.equal(moved.state, 'completed');
    assert.deepEqual(value(await restarted.postReceipt(f.command, f.auth)), original); // Replay before advanced batch version.
    assert.deepEqual(value(await restarted.transfer(movement, f.auth)), moved);
    const changed = structuredClone(f.command); changed.payload.reason = 'Different validated intent';
    assert.equal((await restarted.postReceipt(changed, f.auth)).error.code, 'IDEMPOTENCY_MISMATCH');
    const changedMove = structuredClone(movement); changedMove.payload.quantity.amount = '1';
    assert.equal((await restarted.transfer(changedMove, f.auth)).error.code, 'IDEMPOTENCY_MISMATCH');
    assert.equal(await db.stockLedgerEntry.count({ where: f.auth.scope }), 4);
    assert.equal(await db.stockOperation.count({ where: f.auth.scope }), 2);
    assert.equal((await restarted.outcome({ ...lookup, actorId: randomUUID() }, f.auth)).error.code, 'FORBIDDEN');
  } finally { await db.$disconnect(); await recovery.$disconnect(); }
});

test('stock scope and capability checks precede replay, outcome lookup and balance reads', async () => {
  const db = connect();
  try {
    const f = await fixture(db); completed(await f.app.postReceipt(f.command, f.auth));
    const read = { scope: f.auth.scope, batchId: f.command.payload.batch.id }, lookup = key(f, f.command);
    for (const auth of [undefined, { ...f.auth, capabilities: [] }]) {
      const code = auth ? 'FORBIDDEN' : 'UNAUTHENTICATED';
      assert.equal((await f.app.postReceipt(f.command, auth)).error.code, code);
      assert.equal((await f.app.readBatch(read, auth)).error.code, code);
      assert.equal((await f.app.outcome(lookup, auth)).error.code, code);
    }
    for (const scope of [{ tenantId: randomUUID(), siteId: f.auth.scope.siteId }, { tenantId: f.auth.scope.tenantId, siteId: randomUUID() }]) {
      const foreign = { ...f.auth, scope };
      assert.equal((await f.app.postReceipt(f.command, foreign)).error.code, 'FORBIDDEN');
      assert.equal((await f.app.readBatch(read, foreign)).error.code, 'FORBIDDEN');
      assert.equal((await f.app.outcome(lookup, foreign)).error.code, 'FORBIDDEN');
      assert.equal((await f.app.readBatch({ ...read, scope }, foreign)).error.code, 'NOT_FOUND');
      assert.equal(value(await f.app.outcome({ ...lookup, scope }, foreign)).state, 'not_found');
      const crossScoped = structuredClone(f.command); crossScoped.scope = scope;
      rejected(await f.app.postReceipt(crossScoped, foreign), 'INVALID_REFERENCE');
      assert.equal(await db.stockLedgerEntry.count({ where: scope }), 0);
    }
    const foreignActor = { ...f.auth, actor: { ...f.auth.actor, userId: randomUUID() } };
    assert.equal(value(await f.app.outcome({ ...lookup, actorId: foreignActor.actor.userId }, foreignActor)).state, 'not_found');
    assert.equal((await f.app.outcome(lookup, foreignActor)).error.code, 'FORBIDDEN');
    assert.equal(await db.stockLedgerEntry.count({ where: f.auth.scope }), 2);
  } finally { await db.$disconnect(); }
});

test('terminal stock rejection consumes the identity and remains rejected after availability changes', async () => {
  const db = connect();
  try {
    const f = await fixture(db, '10', '3'); completed(await f.app.postReceipt(f.command, f.auth));
    const denied = transfer(f, '11'), original = rejected(await f.app.transfer(denied, f.auth), 'INSUFFICIENT_STOCK');
    const moved = transfer(f, '5'); completed(await f.app.transfer(moved, f.auth));
    const back = { ...transfer(f, '5', 2), payload: { ...transfer(f).payload, sourceLocationId: f.destination.id, destinationLocationId: f.source.id, quantity: quantity('5') } };
    completed(await f.app.transfer(back, f.auth));
    assert.deepEqual(value(await f.app.transfer(denied, f.auth)), original);
    assert.deepEqual(value(await f.app.outcome(key(f, denied, 'inventory.transfer'), f.auth)), original);
    const correctedSameId = structuredClone(denied); correctedSameId.payload.quantity.amount = '1'; correctedSameId.expectedVersion = 3;
    assert.equal((await f.app.transfer(correctedSameId, f.auth)).error.code, 'IDEMPOTENCY_MISMATCH');
    assert.equal(await db.stockLedgerEntry.count({ where: f.auth.scope }), 6);
    const duplicateLine = structuredClone(f.command); duplicateLine.operationId = randomUUID(); duplicateLine.payload.batch.id = randomUUID();
    rejected(await f.app.postReceipt(duplicateLine, f.auth), 'BATCH_CONFLICT');
    assert.equal(await db.stockBatch.count({ where: f.auth.scope }), 1);
  } finally { await db.$disconnect(); }
});

test('independent database transactions contend before the balance lock and cannot double spend', async () => {
  const db = connect(), other = connect();
  try {
    const f = await fixture(db, '10', '0'); completed(await f.app.postReceipt(f.command, f.auth));
    let arrivals = 0, release, timedOut = false;
    const gate = new Promise(resolve => { release = resolve; });
    const barrier = client => client.$extends({ query: { stockOperation: { async findUnique({ args, query }) {
      const existing = await query(args);
      if (++arrivals === 2) release();
      await gate; return existing;
    } } } });
    const left = transfer(f, '7'), right = transfer(f, '7');
    const timeout = setTimeout(() => { timedOut = true; release(); }, 3000);
    const results = await Promise.all([appFor(barrier(db)).transfer(left, f.auth), appFor(barrier(other)).transfer(right, f.auth)]);
    clearTimeout(timeout);
    assert.equal(timedOut, false, 'both live transactions must reach the barrier before either proceeds');
    assert.equal(arrivals, 2, 'both independent transactions reached the barrier');
    const outcomes = results.map(value);
    assert.equal(outcomes.filter(o => o.state === 'completed').length, 1);
    assert.equal(outcomes.find(o => o.state === 'rejected').error.code, 'VERSION_CONFLICT');
    const after = value(await f.app.readBatch({ scope: f.auth.scope, batchId: f.command.payload.batch.id }, f.auth));
    assert.equal(after.batch.version, 2);
    assert.equal(after.balances.find(b => b.locationId === f.source.id).amount, '3');
    assert.equal(after.balances.find(b => b.locationId === f.destination.id).amount, '7');
    assert.equal(after.entries.length, 3);
    rejected(await f.app.transfer(transfer(f, '7', 2), f.auth), 'INSUFFICIENT_STOCK');
    assert.equal(await db.stockLedgerEntry.count({ where: f.auth.scope }), 3);
  } finally { await db.$disconnect(); await other.$disconnect(); }
});

test('stock audit/outcome or ledger failure rolls back both transfer sides and permits original-ID retry', async () => {
  const db = connect();
  try {
    const f = await fixture(db); completed(await f.app.postReceipt(f.command, f.auth));
    const read = { scope: f.auth.scope, batchId: f.command.payload.batch.id };
    for (const model of ['stockOperation', 'stockLedgerEntry']) {
      const faulted = db.$extends({ query: { [model]: { create() { throw new Error('Synthetic stock transaction failure'); } } } });
      const before = value(await f.app.readBatch(read, f.auth));
      const priorOperations = await db.stockOperation.count({ where: f.auth.scope });
      const command = transfer(f, '10', before.batch.version);
      const failed = await appFor(faulted).transfer(command, f.auth);
      assert.equal(failed.ok, false); assert.equal(failed.error.code, 'OUTCOME_UNCERTAIN');
      assert.deepEqual(value(await f.app.readBatch(read, f.auth)), before);
      assert.equal(value(await f.app.outcome(key(f, command, 'inventory.transfer'), f.auth)).state, 'not_found');
      assert.equal(await db.stockOperation.count({ where: f.auth.scope }), priorOperations);
      assert.equal(await db.stockLedgerEntry.count({ where: f.auth.scope }), before.entries.length);
      completed(await f.app.transfer(command, f.auth));
      assert.equal(await db.stockLedgerEntry.count({ where: f.auth.scope }), before.entries.length + 2);
    }
    const fresh = await fixture(db), faulted = db.$extends({ query: { stockOperation: { create() { throw new Error('Synthetic receipt outcome failure'); } } } });
    assert.equal((await appFor(faulted).postReceipt(fresh.command, fresh.auth)).error.code, 'OUTCOME_UNCERTAIN');
    assert.equal(await db.stockBatch.count({ where: fresh.auth.scope }), 0);
    assert.equal(await db.stockBalance.count({ where: fresh.auth.scope }), 0);
    assert.equal(await db.stockLedgerEntry.count({ where: fresh.auth.scope }), 0);
    assert.equal(value(await fresh.app.outcome(key(fresh, fresh.command), fresh.auth)).state, 'not_found');
    completed(await fresh.app.postReceipt(fresh.command, fresh.auth));
    assert.equal(await db.stockLedgerEntry.count({ where: fresh.auth.scope }), 2);
  } finally { await db.$disconnect(); }
});

test('signed stock deficits remain visible and cannot be spent or silently clamped', async () => {
  const db = connect();
  try {
    const f = await fixture(db, '10', '0'); completed(await f.app.postReceipt(f.command, f.auth));
    // Synthetic projection fixture models an observed deficit; no incident/correction workflow is enabled here.
    await db.stockBalance.updateMany({ where: { ...f.auth.scope, batchId: f.command.payload.batch.id, locationId: f.source.id, bucket: 'usable' }, data: { amount: '-1.125' } });
    const before = value(await f.app.readBatch({ scope: f.auth.scope, batchId: f.command.payload.batch.id }, f.auth));
    assert.equal(before.balances[0].amount, '-1.125'); assert.equal(before.balances[0].deficit, '1.125');
    rejected(await f.app.transfer(transfer(f, '1'), f.auth), 'INSUFFICIENT_STOCK');
    const after = value(await f.app.readBatch({ scope: f.auth.scope, batchId: f.command.payload.batch.id }, f.auth));
    assert.deepEqual(after, before); assert.equal(after.entries.length, 1);
  } finally { await db.$disconnect(); }
});

test('stock forward migration preserves populated catalogue, locations, drafts and existing audit history', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const { Pool } = require('pg'), pool = new Pool({ connectionString: readConfig('kitchen').databaseUrl, connectionTimeoutMillis: 3000 });
  const connection = await pool.connect(), schema = 'stock_upgrade_' + randomUUID().replaceAll('-', '');
  const scope = context().scope, productId = randomUUID(), presentationId = randomUUID(), locationId = randomUUID(), receiptId = randomUUID();
  try {
    await connection.query(`CREATE SCHEMA "${schema}"`); await connection.query(`SET search_path TO "${schema}"`);
    const root = new URL('../../services/kitchen/prisma/migrations/', import.meta.url);
    const migrations = readdirSync(root).filter(name => /^\d/.test(name)).sort();
    const stockMigration = '202612090001_stock_ledger';
    for (const migration of migrations.filter(name => name < stockMigration)) await connection.query(readFileSync(new URL(migration + '/migration.sql', root), 'utf8'));
    await connection.query('INSERT INTO "CatalogueProduct" (id,"tenantId","siteId",name,presentation) VALUES ($1,$2,$3,$4,$5)', [productId, scope.tenantId, scope.siteId, 'Preserved stock fixture', 'Preserved presentation']);
    await connection.query('INSERT INTO "ProductPresentation" (id,"tenantId","siteId","productId",label) VALUES ($1,$2,$3,$4,$5)', [presentationId, scope.tenantId, scope.siteId, productId, 'Preserved package']);
    await connection.query('INSERT INTO "ReceiptLocation" (id,"tenantId","siteId",name,category) VALUES ($1,$2,$3,$4,$5)', [locationId, scope.tenantId, scope.siteId, 'Preserved reserve', 'dry']);
    await connection.query('INSERT INTO "ReceiptDraft" (id,"tenantId","siteId",version,snapshot,"recordedAt") VALUES ($1,$2,$3,1,$4,now())', [receiptId, scope.tenantId, scope.siteId, { preserved: true }]);
    await connection.query('INSERT INTO "ReceiptDraftRevision" ("receiptId","tenantId","siteId",version,"actorId","sessionId","correlationId","recordedAt",snapshot) VALUES ($1,$2,$3,1,$4,$5,$6,now(),$7)', [receiptId, scope.tenantId, scope.siteId, randomUUID(), randomUUID(), randomUUID(), { preservedAudit: true }]);
    const preserved = async () => {
      const rows = {};
      for (const table of ['CatalogueProduct', 'ProductPresentation', 'ReceiptLocation', 'ReceiptDraft', 'ReceiptDraftRevision']) rows[table] = (await connection.query(`SELECT row_to_json(t) AS row FROM "${table}" t`)).rows;
      return rows;
    };
    const before = await preserved();
    for (const migration of migrations.filter(name => name >= stockMigration)) await connection.query(readFileSync(new URL(migration + '/migration.sql', root), 'utf8'));
    assert.deepEqual(await preserved(), before);
    const tables = (await connection.query('SELECT tablename FROM pg_tables WHERE schemaname=$1', [schema])).rows.map(row => row.tablename);
    for (const table of ['StockBatch', 'StockBalance', 'StockOperation', 'StockLedgerEntry']) assert.ok(tables.includes(table));
    const batchId = randomUUID();
    await connection.query('INSERT INTO "StockBatch" (id,"tenantId","siteId","productId","presentationId","presentationVersion","receiptId","lineId",code,expiry,unit,basis,resolution,version,"recordedAt") VALUES ($1,$2,$3,$4,$5,1,$6,$7,$8,$8,\'g\',\'as_received\',1,1,now())', [batchId, scope.tenantId, scope.siteId, productId, presentationId, receiptId, randomUUID(), unknown]);
    await connection.query('INSERT INTO "StockBalance" ("tenantId","siteId","batchId","locationId",bucket,amount) VALUES ($1,$2,$3,$4,\'usable\',-1.125)', [scope.tenantId, scope.siteId, batchId, locationId]);
    assert.equal((await connection.query('SELECT amount::text AS amount FROM "StockBalance"')).rows[0].amount, '-1.125000000');
  } finally {
    await connection.query('ROLLBACK'); await connection.query('SET search_path TO public');
    await connection.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`); connection.release(); await pool.end();
  }
});

test('receipt posting requires version zero and durably consumes a rejected nonzero-version identity', async () => {
  const db = connect();
  try {
    const f = await fixture(db), command = { ...f.command, expectedVersion: 1 };
    const denied = rejected(await f.app.postReceipt(command, f.auth), 'VERSION_CONFLICT');
    assert.deepEqual(value(await f.app.postReceipt(command, f.auth)), denied);
    assert.deepEqual(value(await f.app.outcome(key(f, command), f.auth)), denied);
    assert.equal((await f.app.postReceipt({ ...command, expectedVersion: 0 }, f.auth)).error.code, 'IDEMPOTENCY_MISMATCH');
    assert.equal(await db.stockBatch.count({ where: f.auth.scope }), 0);
    assert.equal(await db.stockBalance.count({ where: f.auth.scope }), 0);
    assert.equal(await db.stockLedgerEntry.count({ where: f.auth.scope }), 0);
    assert.equal(await db.stockOperation.count({ where: f.auth.scope }), 1);
    completed(await f.app.postReceipt({ ...f.command, operationId: randomUUID() }, f.auth));
  } finally { await db.$disconnect(); }
});

test('transfers recheck active scoped catalogue while preserving the original presentation version', async () => {
  const db = connect();
  try {
    for (const inactive of ['catalogueProduct', 'productPresentation']) {
      const f = await fixture(db); completed(await f.app.postReceipt(f.command, f.auth));
      const reference = f.command.payload.product;
      await db.productPresentation.update({ where: { id: reference.presentationId }, data: { version: 2 } });
      completed(await f.app.transfer(transfer(f, '1'), f.auth));
      const read = { scope: f.auth.scope, batchId: f.command.payload.batch.id };
      const before = value(await f.app.readBatch(read, f.auth));
      assert.equal(before.batch.product.presentationVersion, 1);
      assert.ok(before.entries.every(entry => entry.product.presentationVersion === 1));
      await db[inactive].update({ where: { id: inactive === 'catalogueProduct' ? reference.productId : reference.presentationId }, data: { isActive: false } });
      const command = transfer(f, '1', 2), denied = rejected(await f.app.transfer(command, f.auth), 'INVALID_REFERENCE');
      assert.deepEqual(value(await f.app.outcome(key(f, command, 'inventory.transfer'), f.auth)), denied);
      assert.deepEqual(value(await f.app.readBatch(read, f.auth)), before);
      await db[inactive].update({ where: { id: inactive === 'catalogueProduct' ? reference.productId : reference.presentationId }, data: { isActive: true } });
      assert.deepEqual(value(await f.app.transfer(command, f.auth)), denied);
      completed(await f.app.transfer({ ...command, operationId: randomUUID() }, f.auth));
    }
  } finally { await db.$disconnect(); }
});

test('stock database guards preserve scoped references, full operation identity and immutable batch provenance', async () => {
  const db = connect();
  try {
    const f = await fixture(db), posted = completed(await f.app.postReceipt(f.command, f.auth));
    const batchKey = { tenantId_siteId_id: { ...f.auth.scope, id: posted.batchId } };
    await assert.rejects(db.stockBatch.update({ where: batchKey, data: { productId: randomUUID(), version: 2 } }));
    await assert.rejects(db.stockBatch.delete({ where: batchKey }));
    const foreign = await fixture(db);
    await assert.rejects(db.stockBalance.create({ data: { ...f.auth.scope, batchId: posted.batchId, locationId: foreign.source.id, bucket: 'usable', amount: '1' } }));
    await assert.rejects(db.stockBalance.create({ data: { ...f.auth.scope, batchId: posted.batchId, locationId: f.destination.id, bucket: 'unsupported', amount: '1' } }));
    const original = await db.stockLedgerEntry.findUniqueOrThrow({ where: { id: posted.entryIds[0] } });
    await assert.rejects(db.$transaction(async tx => {
      await tx.stockLedgerEntry.create({ data: { ...original, id: randomUUID(), operationId: randomUUID() } });
    }));
    for (const data of [{ amount: '-1' }, { unit: 'each', amount: '0.5' }, { kind: 'inventory.transfer' }, { direction: 'debit' }]) {
      await assert.rejects(db.stockLedgerEntry.create({ data: { ...original, id: randomUUID(), ...data } }));
    }
    assert.equal(await db.stockLedgerEntry.count({ where: f.auth.scope }), 2);
    assert.equal((await db.stockBatch.findUniqueOrThrow({ where: batchKey })).version, 1);
  } finally { await db.$disconnect(); }
});
