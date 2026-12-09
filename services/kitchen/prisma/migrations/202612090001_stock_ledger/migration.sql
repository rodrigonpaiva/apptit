BEGIN;

-- CreateTable
CREATE TABLE "StockBatch" (
    "id" UUID NOT NULL,
    "tenantId" UUID NOT NULL,
    "siteId" UUID NOT NULL,
    "productId" UUID NOT NULL,
    "presentationId" UUID NOT NULL,
    "presentationVersion" INTEGER NOT NULL,
    "receiptId" UUID NOT NULL,
    "lineId" UUID NOT NULL,
    "code" JSONB NOT NULL,
    "expiry" JSONB NOT NULL,
    "unit" VARCHAR(10) NOT NULL,
    "basis" VARCHAR(20) NOT NULL,
    "resolution" DECIMAL(24,9) NOT NULL,
    "version" INTEGER NOT NULL,
    "recordedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "StockBatch_pkey" PRIMARY KEY ("tenantId","siteId","id")
);

-- CreateTable
CREATE TABLE "StockBalance" (
    "tenantId" UUID NOT NULL,
    "siteId" UUID NOT NULL,
    "batchId" UUID NOT NULL,
    "locationId" UUID NOT NULL,
    "bucket" VARCHAR(20) NOT NULL,
    "amount" DECIMAL(24,9) NOT NULL,

    CONSTRAINT "StockBalance_pkey" PRIMARY KEY ("tenantId","siteId","batchId","locationId","bucket")
);

-- CreateTable
CREATE TABLE "StockOperation" (
    "tenantId" UUID NOT NULL,
    "siteId" UUID NOT NULL,
    "actorId" UUID NOT NULL,
    "action" VARCHAR(40) NOT NULL,
    "operationId" UUID NOT NULL,
    "intentHash" CHAR(64) NOT NULL,
    "command" JSONB NOT NULL,
    "outcome" JSONB NOT NULL,
    "actorName" VARCHAR(200) NOT NULL,
    "sessionId" UUID NOT NULL,
    "correlationId" UUID NOT NULL,
    "recordedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "StockOperation_pkey" PRIMARY KEY ("tenantId","siteId","actorId","action","operationId")
);

-- CreateTable
CREATE TABLE "StockLedgerEntry" (
    "id" UUID NOT NULL,
    "tenantId" UUID NOT NULL,
    "siteId" UUID NOT NULL,
    "batchId" UUID NOT NULL,
    "locationId" UUID NOT NULL,
    "actorId" UUID NOT NULL,
    "action" VARCHAR(40) NOT NULL,
    "operationId" UUID NOT NULL,
    "kind" VARCHAR(40) NOT NULL,
    "direction" VARCHAR(10) NOT NULL,
    "bucket" VARCHAR(20) NOT NULL,
    "amount" DECIMAL(24,9) NOT NULL,
    "unit" VARCHAR(10) NOT NULL,
    "basis" VARCHAR(20) NOT NULL,
    "resolution" DECIMAL(24,9) NOT NULL,
    "reason" VARCHAR(500) NOT NULL,
    "actorName" VARCHAR(200) NOT NULL,
    "recordedAt" TIMESTAMPTZ(3) NOT NULL,
    "snapshot" JSONB NOT NULL,

    CONSTRAINT "StockLedgerEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "StockBatch_tenantId_siteId_receiptId_lineId_key" ON "StockBatch"("tenantId", "siteId", "receiptId", "lineId");

-- CreateIndex
CREATE INDEX "StockLedgerEntry_tenantId_siteId_batchId_recordedAt_id_idx" ON "StockLedgerEntry"("tenantId", "siteId", "batchId", "recordedAt", "id");

-- CreateIndex
CREATE UNIQUE INDEX "ProductPresentation_id_productId_tenantId_siteId_key" ON "ProductPresentation"("id", "productId", "tenantId", "siteId");

-- CreateIndex
CREATE UNIQUE INDEX "ReceiptLocation_id_tenantId_siteId_key" ON "ReceiptLocation"("id", "tenantId", "siteId");

-- AddForeignKey
ALTER TABLE "StockBatch" ADD CONSTRAINT "StockBatch_presentationId_productId_tenantId_siteId_fkey" FOREIGN KEY ("presentationId", "productId", "tenantId", "siteId") REFERENCES "ProductPresentation"("id", "productId", "tenantId", "siteId") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "StockBalance" ADD CONSTRAINT "StockBalance_tenantId_siteId_batchId_fkey" FOREIGN KEY ("tenantId", "siteId", "batchId") REFERENCES "StockBatch"("tenantId", "siteId", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "StockBalance" ADD CONSTRAINT "StockBalance_locationId_tenantId_siteId_fkey" FOREIGN KEY ("locationId", "tenantId", "siteId") REFERENCES "ReceiptLocation"("id", "tenantId", "siteId") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "StockLedgerEntry" ADD CONSTRAINT "StockLedgerEntry_tenantId_siteId_batchId_fkey" FOREIGN KEY ("tenantId", "siteId", "batchId") REFERENCES "StockBatch"("tenantId", "siteId", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "StockLedgerEntry" ADD CONSTRAINT "StockLedgerEntry_locationId_tenantId_siteId_fkey" FOREIGN KEY ("locationId", "tenantId", "siteId") REFERENCES "ReceiptLocation"("id", "tenantId", "siteId") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "StockLedgerEntry" ADD CONSTRAINT "StockLedgerEntry_tenantId_siteId_actorId_action_operationI_fkey" FOREIGN KEY ("tenantId", "siteId", "actorId", "action", "operationId") REFERENCES "StockOperation"("tenantId", "siteId", "actorId", "action", "operationId") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- A successful operation result is inserted last; movements and outcome become
-- visible together at commit. A failed result insert rolls back every stock row.
ALTER TABLE "StockLedgerEntry" ALTER CONSTRAINT "StockLedgerEntry_tenantId_siteId_actorId_action_operationI_fkey" DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE "StockBatch" ADD CONSTRAINT "StockBatch_quantity_check" CHECK (
 "unit" IN ('g','ml','each') AND "basis" IN ('as_received','raw_net','prepared')
 AND "resolution">0 AND ("unit"<>'each' OR trunc("resolution")="resolution")
 AND "version">0 AND "presentationVersion">0);
-- Signed balances intentionally preserve already-recorded deficits. Normal
-- commands recheck sufficient usable availability under lock; reads never clamp.
ALTER TABLE "StockBalance" ADD CONSTRAINT "StockBalance_bucket_check" CHECK ("bucket" IN ('usable','quarantined'));
ALTER TABLE "StockOperation" ADD CONSTRAINT "StockOperation_action_check" CHECK ("action" IN ('inventory.receipt.post','inventory.transfer'));
ALTER TABLE "StockLedgerEntry" ADD CONSTRAINT "StockLedgerEntry_quantity_check" CHECK (
 "amount">0 AND "resolution">0 AND "unit" IN ('g','ml','each')
 AND "basis" IN ('as_received','raw_net','prepared')
 AND ("unit"<>'each' OR (trunc("amount")="amount" AND trunc("resolution")="resolution")));
ALTER TABLE "StockLedgerEntry" ADD CONSTRAINT "StockLedgerEntry_kind_check" CHECK (
 ("kind"='receipt.accepted' AND "action"='inventory.receipt.post' AND "direction"='credit' AND "bucket"='usable') OR
 ("kind"='receipt.quarantined' AND "action"='inventory.receipt.post' AND "direction"='credit' AND "bucket"='quarantined') OR
 ("kind"='transfer.debit' AND "action"='inventory.transfer' AND "direction"='debit' AND "bucket"='usable') OR
 ("kind"='transfer.credit' AND "action"='inventory.transfer' AND "direction"='credit' AND "bucket"='usable'));

CREATE FUNCTION reject_stock_history_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 RAISE EXCEPTION 'Stock ledger and operation audit history is append-only';
END;
$$;
CREATE TRIGGER "StockLedgerEntry_append_only" BEFORE UPDATE OR DELETE ON "StockLedgerEntry"
 FOR EACH ROW EXECUTE FUNCTION reject_stock_history_change();
CREATE TRIGGER "StockOperation_append_only" BEFORE UPDATE OR DELETE ON "StockOperation"
 FOR EACH ROW EXECUTE FUNCTION reject_stock_history_change();

CREATE FUNCTION guard_stock_batch_identity() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Stock batch history cannot be deleted'; END IF;
 IF (to_jsonb(NEW)-'version') IS DISTINCT FROM (to_jsonb(OLD)-'version') THEN
  RAISE EXCEPTION 'Original stock batch identity and provenance are immutable';
 END IF;
 IF NEW."version"<>OLD."version"+1 THEN RAISE EXCEPTION 'Stock batch version must advance once'; END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER "StockBatch_identity_guard" BEFORE UPDATE OR DELETE ON "StockBatch"
 FOR EACH ROW EXECUTE FUNCTION guard_stock_batch_identity();
COMMIT;
