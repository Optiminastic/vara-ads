-- Ledger phase A: campaign holds, ad spend, publisher balances, payouts,
-- Razorpay settlement reconciliation. Additive only: new tables, new nullable
-- columns, wider CHECK lists on the ledger tables (created in the previous
-- migration), and opening entries that mirror balances that already exist.
-- No existing business row is changed except `campaign."holdTransferId"`.

-- 1. Accounts can belong to a publisher -------------------------------------
ALTER TABLE "ledger_account" ADD COLUMN "publisherId" TEXT;
ALTER TABLE "ledger_account" ADD CONSTRAINT "ledger_account_publisherId_fkey"
    FOREIGN KEY ("publisherId") REFERENCES "publisher"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE UNIQUE INDEX "ledger_account_publisherId_code_key" ON "ledger_account"("publisherId", "code");

ALTER TABLE "ledger_account" DROP CONSTRAINT "ledger_account_code_check";
ALTER TABLE "ledger_account" ADD CONSTRAINT "ledger_account_code_check" CHECK ("code" IN
    ('advertiser_wallet', 'publisher_pending', 'publisher_available',
     'razorpay_clearing', 'opening_balance', 'campaign_holds', 'ad_revenue',
     'gateway_fees', 'bank_settlement', 'payout_clearing'));

ALTER TABLE "ledger_account" DROP CONSTRAINT "ledger_account_owner_check";
ALTER TABLE "ledger_account" ADD CONSTRAINT "ledger_account_owner_check" CHECK (
    (("code" = 'advertiser_wallet') = ("advertiserId" IS NOT NULL)) AND
    (("code" IN ('publisher_pending', 'publisher_available')) = ("publisherId" IS NOT NULL)));

DROP INDEX "ledger_account_system_code_key";
CREATE UNIQUE INDEX "ledger_account_system_code_key" ON "ledger_account"("code")
    WHERE "advertiserId" IS NULL AND "publisherId" IS NULL;

-- 2. More transfer kinds -------------------------------------------------------
ALTER TABLE "ledger_transfer" DROP CONSTRAINT "ledger_transfer_code_check";
ALTER TABLE "ledger_transfer" ADD CONSTRAINT "ledger_transfer_code_check" CHECK ("code" IN
    ('opening_balance', 'topup', 'campaign_hold', 'spend_publisher', 'spend_platform',
     'earning', 'statement', 'payout', 'payout_sent', 'settlement', 'gateway_fee'));

-- 3. Campaign points at its current hold (a pending transfer) -----------------
ALTER TABLE "campaign" ADD COLUMN "holdTransferId" TEXT;
CREATE UNIQUE INDEX "campaign_holdTransferId_key" ON "campaign"("holdTransferId");
ALTER TABLE "campaign" ADD CONSTRAINT "campaign_holdTransferId_fkey"
    FOREIGN KEY ("holdTransferId") REFERENCES "ledger_transfer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- 4. Ad spend batches reported by the ad server (one row per batch id) --------
CREATE TABLE "ad_spend_batch" (
    "id"                 TEXT         NOT NULL,
    "campaignId"         TEXT         NOT NULL,
    "placementId"        TEXT,
    "publisherId"        TEXT,
    "windowStart"        TIMESTAMP(3) NOT NULL,
    "windowEnd"          TIMESTAMP(3) NOT NULL,
    "impressions"        INTEGER      NOT NULL DEFAULT 0,
    "clicks"             INTEGER      NOT NULL DEFAULT 0,
    "reportedMicros"     BIGINT       NOT NULL,
    "billedMicros"       BIGINT       NOT NULL DEFAULT 0,
    "publisherMicros"    BIGINT       NOT NULL DEFAULT 0,
    "platformMicros"     BIGINT       NOT NULL DEFAULT 0,
    "overdeliveryMicros" BIGINT       NOT NULL DEFAULT 0,
    "createdAt"          TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ad_spend_batch_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ad_spend_batch_amounts_check" CHECK (
        "reportedMicros" >= 0 AND "billedMicros" >= 0 AND "overdeliveryMicros" >= 0 AND
        "billedMicros" + "overdeliveryMicros" = "reportedMicros" AND
        "publisherMicros" + "platformMicros" = "billedMicros"),
    CONSTRAINT "ad_spend_batch_window_check" CHECK ("windowEnd" >= "windowStart")
);
CREATE INDEX "ad_spend_batch_campaignId_windowEnd_idx" ON "ad_spend_batch"("campaignId", "windowEnd");
ALTER TABLE "ad_spend_batch" ADD CONSTRAINT "ad_spend_batch_campaignId_fkey"
    FOREIGN KEY ("campaignId") REFERENCES "campaign"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- 5. Settlement reconciliation runs and their findings --------------------------
CREATE TABLE "recon_run" (
    "id"          TEXT         NOT NULL,
    "provider"    TEXT         NOT NULL DEFAULT 'razorpay',
    "day"         DATE         NOT NULL,
    "status"      TEXT         NOT NULL DEFAULT 'running',
    "matched"     INTEGER      NOT NULL DEFAULT 0,
    "flagged"     INTEGER      NOT NULL DEFAULT 0,
    "error"       TEXT,
    "startedAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt"  TIMESTAMP(3),
    CONSTRAINT "recon_run_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "recon_run_status_check" CHECK ("status" IN ('running', 'ok', 'flagged', 'failed'))
);
CREATE INDEX "recon_run_provider_day_idx" ON "recon_run"("provider", "day");

CREATE TABLE "recon_item" (
    "id"                TEXT         NOT NULL,
    "runId"             TEXT         NOT NULL,
    "providerPaymentId" TEXT,
    "providerOrderId"   TEXT,
    "settlementId"      TEXT,
    "amountMicros"      BIGINT       NOT NULL DEFAULT 0,
    "feeMicros"         BIGINT       NOT NULL DEFAULT 0,
    "outcome"           TEXT         NOT NULL,
    "detail"            TEXT,
    "createdAt"         TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "recon_item_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "recon_item_outcome_check" CHECK ("outcome" IN
        ('matched', 'credited_late', 'unknown_payment', 'amount_mismatch', 'unsettled'))
);
CREATE INDEX "recon_item_runId_idx" ON "recon_item"("runId");
CREATE INDEX "recon_item_providerPaymentId_idx" ON "recon_item"("providerPaymentId");
ALTER TABLE "recon_item" ADD CONSTRAINT "recon_item_runId_fkey"
    FOREIGN KEY ("runId") REFERENCES "recon_run"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- 6. New system accounts --------------------------------------------------------
INSERT INTO "ledger_account" ("id", "code", "noNegative") VALUES
    ('la_sys_campaign_holds', 'campaign_holds', false),
    ('la_sys_ad_revenue', 'ad_revenue', false),
    ('la_sys_gateway_fees', 'gateway_fees', false),
    ('la_sys_bank_settlement', 'bank_settlement', false),
    ('la_sys_payout_clearing', 'payout_clearing', false);

-- 7. Wallet accounts for wallets created since the previous migration -----------
INSERT INTO "ledger_account" ("id", "code", "advertiserId", "noNegative")
SELECT 'la_wallet_' || w."advertiserId", 'advertiser_wallet', w."advertiserId", true
FROM "wallet" w
WHERE NOT EXISTS (SELECT 1 FROM "ledger_account" a WHERE a."advertiserId" = w."advertiserId");

INSERT INTO "ledger_transfer" ("id", "debitAccountId", "creditAccountId", "amountMicros", "status", "code")
SELECT 'opening:' || w."id", 'la_sys_opening_balance', 'la_wallet_' || w."advertiserId", w."balanceMicros", 'posted', 'opening_balance'
FROM "wallet" w
JOIN "ledger_account" a ON a."advertiserId" = w."advertiserId"
WHERE w."balanceMicros" > 0 AND a."creditsPostedMicros" = 0 AND a."debitsPostedMicros" = 0
ON CONFLICT ("id") DO NOTHING;

UPDATE "ledger_account" a SET "creditsPostedMicros" = w."balanceMicros"
FROM "wallet" w
WHERE a."advertiserId" = w."advertiserId" AND w."balanceMicros" > 0
  AND a."creditsPostedMicros" = 0 AND a."debitsPostedMicros" = 0;

-- 8. Existing campaign reservations become pending holds -------------------------
INSERT INTO "ledger_transfer" ("id", "debitAccountId", "creditAccountId", "amountMicros", "status", "code", "reference")
SELECT 'hold:' || c."id" || ':opening', 'la_wallet_' || c."advertiserId", 'la_sys_campaign_holds', c."reservedMicros", 'pending', 'campaign_hold', c."id"
FROM "campaign" c
WHERE c."reservedMicros" > 0;

UPDATE "campaign" SET "holdTransferId" = 'hold:' || "id" || ':opening' WHERE "reservedMicros" > 0;

UPDATE "ledger_account" a SET "debitsPendingMicros" = h.total
FROM (SELECT "advertiserId", SUM("reservedMicros") AS total FROM "campaign" WHERE "reservedMicros" > 0 GROUP BY 1) h
WHERE a."advertiserId" = h."advertiserId";

UPDATE "ledger_account" SET "creditsPendingMicros" =
    (SELECT COALESCE(SUM("reservedMicros"), 0) FROM "campaign" WHERE "reservedMicros" > 0)
WHERE "id" = 'la_sys_campaign_holds';

-- 9. Publisher accounts with opening balances -------------------------------------
-- publisher_available mirrors publisher_wallet."availableMicros"; publisher_pending
-- holds the NET of earnings not yet on a statement.
INSERT INTO "ledger_account" ("id", "code", "publisherId", "noNegative")
SELECT 'la_pub_avail_' || pw."publisherId", 'publisher_available', pw."publisherId", true FROM "publisher_wallet" pw
UNION ALL
SELECT 'la_pub_pend_' || pw."publisherId", 'publisher_pending', pw."publisherId", true FROM "publisher_wallet" pw;

INSERT INTO "ledger_transfer" ("id", "debitAccountId", "creditAccountId", "amountMicros", "status", "code")
SELECT 'opening:pub_avail:' || pw."id", 'la_sys_opening_balance', 'la_pub_avail_' || pw."publisherId", pw."availableMicros", 'posted', 'opening_balance'
FROM "publisher_wallet" pw WHERE pw."availableMicros" > 0;

INSERT INTO "ledger_transfer" ("id", "debitAccountId", "creditAccountId", "amountMicros", "status", "code")
SELECT 'opening:pub_pend:' || pw."id", 'la_sys_opening_balance', 'la_pub_pend_' || pw."publisherId", e.net, 'posted', 'opening_balance'
FROM "publisher_wallet" pw
JOIN (SELECT "publisherWalletId", SUM("netMicros") AS net FROM "publisher_earning"
      WHERE "statementId" IS NULL AND status IN ('PENDING', 'CLEARED') GROUP BY 1) e
  ON e."publisherWalletId" = pw."id"
WHERE e.net > 0;

UPDATE "ledger_account" a SET "creditsPostedMicros" = t."amountMicros"
FROM "ledger_transfer" t
WHERE t."code" = 'opening_balance' AND t."creditAccountId" = a."id" AND a."publisherId" IS NOT NULL;

UPDATE "ledger_account" SET "debitsPostedMicros" =
    (SELECT COALESCE(SUM("amountMicros"), 0) FROM "ledger_transfer" WHERE "code" = 'opening_balance')
WHERE "id" = 'la_sys_opening_balance';
