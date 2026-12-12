-- Audit #34: the new-campaign wizard draft is saved per advertiser account on the
-- server, not only in one browser. Additive only: a new table, nothing existing changes.
CREATE TABLE "campaign_draft" (
    "advertiserId" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "savedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "campaign_draft_pkey" PRIMARY KEY ("advertiserId")
);

ALTER TABLE "campaign_draft" ADD CONSTRAINT "campaign_draft_advertiserId_fkey"
    FOREIGN KEY ("advertiserId") REFERENCES "advertiser"("id") ON DELETE CASCADE ON UPDATE CASCADE;
