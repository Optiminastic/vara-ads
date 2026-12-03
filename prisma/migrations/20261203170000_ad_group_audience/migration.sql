-- Additive: an ad group may target one saved audience. Nullable; existing ad
-- groups are untouched. Deleting an audience only clears the link.
ALTER TABLE "ad_group" ADD COLUMN "audienceId" TEXT;

CREATE INDEX "ad_group_audienceId_idx" ON "ad_group"("audienceId");

ALTER TABLE "ad_group" ADD CONSTRAINT "ad_group_audienceId_fkey"
    FOREIGN KEY ("audienceId") REFERENCES "audience"("id") ON DELETE SET NULL ON UPDATE CASCADE;
