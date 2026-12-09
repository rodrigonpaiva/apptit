BEGIN;
-- Align the closed transfer kind with the settled shared contract; direction
-- distinguishes the atomic debit and credit. Preserve the applied migration.
ALTER TABLE "StockLedgerEntry" DROP CONSTRAINT "StockLedgerEntry_kind_check";
ALTER TABLE "StockLedgerEntry" ADD CONSTRAINT "StockLedgerEntry_kind_check" CHECK (
 ("kind"='receipt.accepted' AND "action"='inventory.receipt.post' AND "direction"='credit' AND "bucket"='usable') OR
 ("kind"='receipt.quarantined' AND "action"='inventory.receipt.post' AND "direction"='credit' AND "bucket"='quarantined') OR
 ("kind"='inventory.transfer' AND "action"='inventory.transfer' AND "direction" IN ('debit','credit') AND "bucket"='usable'));
COMMIT;
