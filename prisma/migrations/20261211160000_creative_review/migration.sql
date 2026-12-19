-- Audit #29: every creative is reviewed by Varaads before it may serve.
-- Additive: existing creatives start as PENDING_REVIEW (none had been reviewed).
CREATE TYPE "CreativeReviewStatus" AS ENUM ('PENDING_REVIEW', 'APPROVED', 'REJECTED');

ALTER TABLE "creative"
  ADD COLUMN "reviewStatus"    "CreativeReviewStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
  ADD COLUMN "reviewedAt"      TIMESTAMP(3),
  ADD COLUMN "reviewedBy"      TEXT,
  ADD COLUMN "rejectionReason" TEXT;

CREATE INDEX "creative_reviewStatus_createdAt_idx" ON "creative"("reviewStatus", "createdAt");
