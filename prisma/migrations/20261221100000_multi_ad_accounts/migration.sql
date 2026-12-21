-- Multiple advertising accounts per login, one wallet per user.
-- Additive and data-preserving: no row is deleted, every id is kept.
-- Ends with checks that abort the whole migration if anything is off.

-- Snapshot of the money before anything changes (dropped at the end).
CREATE TEMP TABLE _mig_before ON COMMIT DROP AS
SELECT (SELECT count(*) FROM wallet) AS wallets,
       (SELECT coalesce(sum("balanceMicros"), 0) FROM wallet) AS balance,
       (SELECT coalesce(sum("reservedMicros"), 0) FROM wallet) AS reserved,
       (SELECT coalesce(sum("debitsPostedMicros" + "creditsPostedMicros" + "debitsPendingMicros" + "creditsPendingMicros"), 0) FROM ledger_account) AS ledger,
       (SELECT count(*) FROM wallet_transaction) AS wallet_txs,
       (SELECT count(*) FROM billing_profile) AS billing_profiles;

-- 1. Membership: who may use which advertising account.
CREATE TABLE "advertiser_member" (
  "id"           TEXT NOT NULL,
  "advertiserId" TEXT NOT NULL,
  "userId"       TEXT NOT NULL,
  "role"         TEXT NOT NULL DEFAULT 'OWNER',
  "status"       TEXT NOT NULL DEFAULT 'ACTIVE',
  "createdAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "advertiser_member_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "advertiser_member_role_check" CHECK ("role" IN ('OWNER', 'ADMIN', 'MEMBER')),
  CONSTRAINT "advertiser_member_status_check" CHECK ("status" IN ('ACTIVE', 'REMOVED'))
);
CREATE UNIQUE INDEX "advertiser_member_advertiserId_userId_key" ON "advertiser_member"("advertiserId", "userId");
CREATE INDEX "advertiser_member_userId_status_idx" ON "advertiser_member"("userId", "status");
ALTER TABLE "advertiser_member"
  ADD CONSTRAINT "advertiser_member_advertiserId_fkey" FOREIGN KEY ("advertiserId") REFERENCES "advertiser"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT "advertiser_member_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
INSERT INTO "advertiser_member" ("id", "advertiserId", "userId", "role", "status", "createdAt", "updatedAt")
SELECT 'mem_' || a.id, a.id, a."userId", 'OWNER', 'ACTIVE', a."createdAt", now() FROM "advertiser" a;

-- 2. An advertiser keeps one owner (the wallet payer), but a user may own many.
DROP INDEX "advertiser_userId_key";
CREATE INDEX "advertiser_userId_createdAt_idx" ON "advertiser"("userId", "createdAt");
ALTER TABLE "advertiser"
  ADD COLUMN "status" TEXT NOT NULL DEFAULT 'ACTIVE',
  ADD COLUMN "timezone" TEXT,
  ADD CONSTRAINT "advertiser_status_check" CHECK ("status" IN ('ACTIVE', 'ARCHIVED'));

-- 3. The user's default account (was "active"; no longer one-to-one).
DROP INDEX "user_activeAdvertiserId_key";
ALTER TABLE "user" RENAME COLUMN "activeAdvertiserId" TO "defaultAdvertiserId";
ALTER TABLE "user" RENAME CONSTRAINT "user_activeAdvertiserId_fkey" TO "user_defaultAdvertiserId_fkey";
UPDATE "user" u SET "defaultAdvertiserId" = a.id
  FROM "advertiser" a WHERE a."userId" = u.id AND u."defaultAdvertiserId" IS NULL;

-- 4. The active account of one sign-in (each browser/device separately).
ALTER TABLE "session" ADD COLUMN "activeAdvertiserId" TEXT;
ALTER TABLE "session" ADD CONSTRAINT "session_activeAdvertiserId_fkey"
  FOREIGN KEY ("activeAdvertiserId") REFERENCES "advertiser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- 5. The wallet belongs to the user, shared by all their accounts.
ALTER TABLE "wallet" ADD COLUMN "userId" TEXT, ADD COLUMN "currency" TEXT NOT NULL DEFAULT 'INR';
UPDATE "wallet" w SET "userId" = a."userId" FROM "advertiser" a WHERE a.id = w."advertiserId";
ALTER TABLE "wallet" ALTER COLUMN "userId" SET NOT NULL;
CREATE UNIQUE INDEX "wallet_userId_currency_key" ON "wallet"("userId", "currency");
ALTER TABLE "wallet" ADD CONSTRAINT "wallet_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
-- The old link stays (nullable, no cascade) until the cleanup migration.
ALTER TABLE "wallet" DROP CONSTRAINT "wallet_advertiserId_fkey";
DROP INDEX "wallet_advertiserId_key";
ALTER TABLE "wallet" ALTER COLUMN "advertiserId" DROP NOT NULL;
ALTER TABLE "wallet" ADD CONSTRAINT "wallet_advertiserId_fkey"
  FOREIGN KEY ("advertiserId") REFERENCES "advertiser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "ledger_account" ADD COLUMN "userId" TEXT;
UPDATE "ledger_account" l SET "userId" = a."userId" FROM "advertiser" a WHERE a.id = l."advertiserId";
CREATE UNIQUE INDEX "ledger_account_userId_code_key" ON "ledger_account"("userId", "code");
ALTER TABLE "ledger_account" ADD CONSTRAINT "ledger_account_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
DROP INDEX "ledger_account_advertiserId_key";
CREATE INDEX "ledger_account_advertiserId_idx" ON "ledger_account"("advertiserId");
-- A wallet account now belongs to a user (shared by their accounts). Existing
-- wallet accounts keep their advertiserId; new ones only have userId.
ALTER TABLE "ledger_account" DROP CONSTRAINT "ledger_account_owner_check";
ALTER TABLE "ledger_account" ADD CONSTRAINT "ledger_account_owner_check" CHECK (
  ("code" = 'advertiser_wallet') = ("userId" IS NOT NULL)
  AND ("code" IN ('publisher_pending', 'publisher_available')) = ("publisherId" IS NOT NULL)
);
-- System accounts (one per code) are the ones with no owner at all; wallet
-- accounts keyed only by userId must not count as system accounts.
DROP INDEX "ledger_account_system_code_key";
CREATE UNIQUE INDEX "ledger_account_system_code_key" ON "ledger_account"("code")
  WHERE "advertiserId" IS NULL AND "publisherId" IS NULL AND "userId" IS NULL;

ALTER TABLE "payment_order" ADD COLUMN "userId" TEXT;
UPDATE "payment_order" p SET "userId" = a."userId" FROM "advertiser" a WHERE a.id = p."advertiserId";
ALTER TABLE "payment_order" ALTER COLUMN "userId" SET NOT NULL;
ALTER TABLE "payment_order" ALTER COLUMN "advertiserId" DROP NOT NULL;
ALTER TABLE "payment_order" ADD CONSTRAINT "payment_order_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "payment_order_userId_createdAt_idx" ON "payment_order"("userId", "createdAt");

ALTER TABLE "billing_document" ADD COLUMN "userId" TEXT;
UPDATE "billing_document" d SET "userId" = a."userId" FROM "advertiser" a WHERE a.id = d."advertiserId";
ALTER TABLE "billing_document" ALTER COLUMN "userId" SET NOT NULL;
ALTER TABLE "billing_document" DROP CONSTRAINT "billing_document_advertiserId_fkey";
ALTER TABLE "billing_document" ALTER COLUMN "advertiserId" DROP NOT NULL;
ALTER TABLE "billing_document" ADD CONSTRAINT "billing_document_advertiserId_fkey"
  FOREIGN KEY ("advertiserId") REFERENCES "advertiser"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "billing_document" ADD CONSTRAINT "billing_document_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
CREATE INDEX "billing_document_userId_paidAt_idx" ON "billing_document"("userId", "paidAt");

-- Billing details: one set per user (used on every top-up receipt).
ALTER TABLE "billing_profile" ADD COLUMN "userId" TEXT;
UPDATE "billing_profile" b SET "userId" = a."userId" FROM "advertiser" a WHERE a.id = b."advertiserId";
ALTER TABLE "billing_profile" ALTER COLUMN "userId" SET NOT NULL;
ALTER TABLE "billing_profile" DROP CONSTRAINT "billing_profile_pkey";
ALTER TABLE "billing_profile" ADD CONSTRAINT "billing_profile_pkey" PRIMARY KEY ("userId");
ALTER TABLE "billing_profile" DROP CONSTRAINT "billing_profile_advertiserId_fkey";
ALTER TABLE "billing_profile" ALTER COLUMN "advertiserId" DROP NOT NULL;
ALTER TABLE "billing_profile" ADD CONSTRAINT "billing_profile_advertiserId_fkey"
  FOREIGN KEY ("advertiserId") REFERENCES "advertiser"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "billing_profile" ADD CONSTRAINT "billing_profile_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Which account a wallet movement (hold, spend, release) belongs to.
ALTER TABLE "wallet_transaction" ADD COLUMN "advertiserId" TEXT;
UPDATE "wallet_transaction" t SET "advertiserId" = w."advertiserId" FROM "wallet" w
  WHERE w.id = t."walletId" AND t."type" <> 'DEPOSIT';
ALTER TABLE "wallet_transaction" ADD CONSTRAINT "wallet_transaction_advertiserId_fkey"
  FOREIGN KEY ("advertiserId") REFERENCES "advertiser"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE INDEX "wallet_transaction_advertiserId_occurredAt_idx" ON "wallet_transaction"("advertiserId", "occurredAt");

-- 6. Abort unless everything still adds up.
DO $$
DECLARE b _mig_before%ROWTYPE;
BEGIN
  SELECT * INTO b FROM _mig_before;
  IF EXISTS (SELECT 1 FROM advertiser a WHERE NOT EXISTS (
       SELECT 1 FROM advertiser_member m WHERE m."advertiserId" = a.id AND m."userId" = a."userId" AND m.role = 'OWNER')) THEN
    RAISE EXCEPTION 'multi-account migration: an advertiser has no owner membership';
  END IF;
  IF (SELECT count(*) FROM wallet) <> b.wallets
     OR (SELECT coalesce(sum("balanceMicros"), 0) FROM wallet) <> b.balance
     OR (SELECT coalesce(sum("reservedMicros"), 0) FROM wallet) <> b.reserved
     OR (SELECT count(*) FROM wallet_transaction) <> b.wallet_txs
     OR (SELECT count(*) FROM billing_profile) <> b.billing_profiles THEN
    RAISE EXCEPTION 'multi-account migration: wallet totals changed';
  END IF;
  IF (SELECT coalesce(sum("debitsPostedMicros" + "creditsPostedMicros" + "debitsPendingMicros" + "creditsPendingMicros"), 0) FROM ledger_account) <> b.ledger THEN
    RAISE EXCEPTION 'multi-account migration: ledger totals changed';
  END IF;
  IF EXISTS (SELECT 1 FROM ledger_account WHERE code = 'advertiser_wallet' AND "userId" IS NULL) THEN
    RAISE EXCEPTION 'multi-account migration: an advertiser wallet account has no user';
  END IF;
END $$;
