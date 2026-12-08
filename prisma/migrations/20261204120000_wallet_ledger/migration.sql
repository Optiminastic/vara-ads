-- Double-entry wallet ledger (TigerBeetle-style accounts + immutable transfers)
-- and Razorpay top-up orders. Additive only: no existing row is changed or
-- deleted; existing wallet balances get one opening transfer each.

-- 1. Accounts ---------------------------------------------------------------
CREATE TABLE "ledger_account" (
    "id"                   TEXT         NOT NULL,
    "code"                 TEXT         NOT NULL,
    "advertiserId"         TEXT,
    "noNegative"           BOOLEAN      NOT NULL DEFAULT false,
    "debitsPostedMicros"   BIGINT       NOT NULL DEFAULT 0,
    "creditsPostedMicros"  BIGINT       NOT NULL DEFAULT 0,
    "debitsPendingMicros"  BIGINT       NOT NULL DEFAULT 0,
    "creditsPendingMicros" BIGINT       NOT NULL DEFAULT 0,
    "createdAt"            TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"            TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ledger_account_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ledger_account_code_check" CHECK ("code" IN
        ('advertiser_wallet', 'razorpay_clearing', 'opening_balance',
         'ad_revenue', 'publisher_payable', 'gateway_fees')),
    -- Only wallet accounts belong to an advertiser; system accounts never do.
    CONSTRAINT "ledger_account_owner_check" CHECK (("code" = 'advertiser_wallet') = ("advertiserId" IS NOT NULL)),
    CONSTRAINT "ledger_account_amounts_check" CHECK (
        "debitsPostedMicros" >= 0 AND "creditsPostedMicros" >= 0 AND
        "debitsPendingMicros" >= 0 AND "creditsPendingMicros" >= 0),
    -- TigerBeetle's debits_must_not_exceed_credits: a wallet can never go negative.
    CONSTRAINT "ledger_account_no_negative_check" CHECK (
        NOT "noNegative" OR "creditsPostedMicros" - "debitsPostedMicros" - "debitsPendingMicros" >= 0)
);
CREATE UNIQUE INDEX "ledger_account_advertiserId_key" ON "ledger_account"("advertiserId");
CREATE UNIQUE INDEX "ledger_account_system_code_key" ON "ledger_account"("code") WHERE "advertiserId" IS NULL;
ALTER TABLE "ledger_account" ADD CONSTRAINT "ledger_account_advertiserId_fkey"
    FOREIGN KEY ("advertiserId") REFERENCES "advertiser"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- 2. Transfers (append-only) ------------------------------------------------
CREATE TABLE "ledger_transfer" (
    "id"              TEXT         NOT NULL,
    "debitAccountId"  TEXT         NOT NULL,
    "creditAccountId" TEXT         NOT NULL,
    "amountMicros"    BIGINT       NOT NULL,
    "status"          TEXT         NOT NULL DEFAULT 'posted',
    "code"            TEXT         NOT NULL,
    "reference"       TEXT,
    "createdAt"       TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ledger_transfer_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ledger_transfer_amount_check" CHECK ("amountMicros" > 0),
    CONSTRAINT "ledger_transfer_accounts_check" CHECK ("debitAccountId" <> "creditAccountId"),
    CONSTRAINT "ledger_transfer_status_check" CHECK ("status" IN ('pending', 'posted', 'voided')),
    CONSTRAINT "ledger_transfer_code_check" CHECK ("code" IN ('opening_balance', 'topup'))
);
CREATE INDEX "ledger_transfer_debitAccountId_idx" ON "ledger_transfer"("debitAccountId");
CREATE INDEX "ledger_transfer_creditAccountId_idx" ON "ledger_transfer"("creditAccountId");
CREATE INDEX "ledger_transfer_reference_idx" ON "ledger_transfer"("reference");
ALTER TABLE "ledger_transfer" ADD CONSTRAINT "ledger_transfer_debitAccountId_fkey"
    FOREIGN KEY ("debitAccountId") REFERENCES "ledger_account"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ledger_transfer" ADD CONSTRAINT "ledger_transfer_creditAccountId_fkey"
    FOREIGN KEY ("creditAccountId") REFERENCES "ledger_account"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Transfers are never edited or deleted. The only allowed change is a pending
-- transfer becoming posted or voided (used by campaign reservations later).
CREATE FUNCTION "ledger_transfer_guard"() RETURNS trigger AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        RAISE EXCEPTION 'ledger transfers cannot be deleted';
    END IF;
    IF OLD."status" <> 'pending'
       OR NEW."status" NOT IN ('posted', 'voided')
       OR NEW."id" <> OLD."id"
       OR NEW."debitAccountId" <> OLD."debitAccountId"
       OR NEW."creditAccountId" <> OLD."creditAccountId"
       OR NEW."amountMicros" <> OLD."amountMicros"
       OR NEW."code" <> OLD."code"
       OR NEW."reference" IS DISTINCT FROM OLD."reference"
       OR NEW."createdAt" <> OLD."createdAt" THEN
        RAISE EXCEPTION 'ledger transfers are immutable';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "ledger_transfer_immutable"
    BEFORE UPDATE OR DELETE ON "ledger_transfer"
    FOR EACH ROW EXECUTE FUNCTION "ledger_transfer_guard"();

-- 3. Payment orders (one per Razorpay order) --------------------------------
CREATE TABLE "payment_order" (
    "id"                TEXT         NOT NULL,
    "advertiserId"      TEXT         NOT NULL,
    "provider"          TEXT         NOT NULL DEFAULT 'razorpay',
    "providerOrderId"   TEXT         NOT NULL,
    "providerPaymentId" TEXT,
    "amountMicros"      BIGINT       NOT NULL,
    "currency"          TEXT         NOT NULL DEFAULT 'INR',
    "status"            TEXT         NOT NULL DEFAULT 'created',
    "transferId"        TEXT,
    "failureReason"     TEXT,
    "createdAt"         TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"         TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "payment_order_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "payment_order_amount_check" CHECK ("amountMicros" > 0),
    CONSTRAINT "payment_order_status_check" CHECK ("status" IN ('created', 'paid', 'failed'))
);
CREATE UNIQUE INDEX "payment_order_providerOrderId_key" ON "payment_order"("providerOrderId");
CREATE UNIQUE INDEX "payment_order_providerPaymentId_key" ON "payment_order"("providerPaymentId");
CREATE UNIQUE INDEX "payment_order_transferId_key" ON "payment_order"("transferId");
CREATE INDEX "payment_order_advertiserId_createdAt_idx" ON "payment_order"("advertiserId", "createdAt");
ALTER TABLE "payment_order" ADD CONSTRAINT "payment_order_advertiserId_fkey"
    FOREIGN KEY ("advertiserId") REFERENCES "advertiser"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "payment_order" ADD CONSTRAINT "payment_order_transferId_fkey"
    FOREIGN KEY ("transferId") REFERENCES "ledger_transfer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- 4. System accounts, a wallet account per existing wallet, opening balances --
INSERT INTO "ledger_account" ("id", "code", "noNegative") VALUES
    ('la_sys_opening_balance', 'opening_balance', false),
    ('la_sys_razorpay_clearing', 'razorpay_clearing', false);

INSERT INTO "ledger_account" ("id", "code", "advertiserId", "noNegative")
SELECT 'la_wallet_' || w."advertiserId", 'advertiser_wallet', w."advertiserId", true
FROM "wallet" w;

INSERT INTO "ledger_transfer" ("id", "debitAccountId", "creditAccountId", "amountMicros", "status", "code")
SELECT 'opening:' || w."id", 'la_sys_opening_balance', 'la_wallet_' || w."advertiserId", w."balanceMicros", 'posted', 'opening_balance'
FROM "wallet" w
WHERE w."balanceMicros" > 0;

UPDATE "ledger_account" a
SET "creditsPostedMicros" = w."balanceMicros"
FROM "wallet" w
WHERE a."advertiserId" = w."advertiserId" AND w."balanceMicros" > 0;

UPDATE "ledger_account"
SET "debitsPostedMicros" = (SELECT COALESCE(SUM("balanceMicros"), 0) FROM "wallet" WHERE "balanceMicros" > 0)
WHERE "id" = 'la_sys_opening_balance';
