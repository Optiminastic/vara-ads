-- Audit #40: billing details (GSTIN, address) and numbered receipts for wallet
-- top-ups and refunds. Additive only: two new tables and a sequence; nothing
-- existing changes. No tax is calculated: the GSTIN is only recorded.

CREATE TABLE "billing_profile" (
    "advertiserId" TEXT NOT NULL,
    "legalName" TEXT NOT NULL,
    "gstin" TEXT,
    "addressLine1" TEXT NOT NULL,
    "addressLine2" TEXT,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "postalCode" TEXT NOT NULL,
    "country" TEXT NOT NULL DEFAULT 'IN',
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "billing_profile_pkey" PRIMARY KEY ("advertiserId")
);

ALTER TABLE "billing_profile" ADD CONSTRAINT "billing_profile_advertiserId_fkey"
    FOREIGN KEY ("advertiserId") REFERENCES "advertiser"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- One number series for all billing documents, so numbers never repeat.
CREATE SEQUENCE "billing_document_number_seq";

CREATE TABLE "billing_document" (
    "id" TEXT NOT NULL,
    "advertiserId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "walletTransactionId" TEXT,
    "amountMicros" BIGINT NOT NULL,
    "paidAt" TIMESTAMP(3) NOT NULL,
    "reference" TEXT,
    "billedTo" JSONB NOT NULL,
    "issuedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "billing_document_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "billing_document_kind_check" CHECK ("kind" IN ('RECEIPT', 'REFUND'))
);

CREATE UNIQUE INDEX "billing_document_number_key" ON "billing_document"("number");
CREATE UNIQUE INDEX "billing_document_walletTransactionId_key" ON "billing_document"("walletTransactionId");
CREATE INDEX "billing_document_advertiserId_paidAt_idx" ON "billing_document"("advertiserId", "paidAt");

ALTER TABLE "billing_document" ADD CONSTRAINT "billing_document_advertiserId_fkey"
    FOREIGN KEY ("advertiserId") REFERENCES "advertiser"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- The document keeps its own copy of amount, date and reference, so it stays
-- complete even if the wallet entry is ever removed.
ALTER TABLE "billing_document" ADD CONSTRAINT "billing_document_walletTransactionId_fkey"
    FOREIGN KEY ("walletTransactionId") REFERENCES "wallet_transaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;
