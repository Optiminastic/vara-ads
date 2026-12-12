-- Audit #23: an ad (creative) can belong to one ad group of its campaign.
-- Additive only: a nullable column. Existing creatives keep NULL, meaning they
-- still serve in every ad group of their campaign; no rows are changed.
ALTER TABLE "creative" ADD COLUMN "adGroupId" TEXT;

CREATE INDEX "creative_adGroupId_idx" ON "creative"("adGroupId");

ALTER TABLE "creative" ADD CONSTRAINT "creative_adGroupId_fkey"
    FOREIGN KEY ("adGroupId") REFERENCES "ad_group"("id") ON DELETE SET NULL ON UPDATE CASCADE;
