-- Fuller Meta Ads copies. Additive only: new nullable or defaulted columns.
-- Ad sets keep their budget, schedule and full targeting (Meta's own JSON plus
-- a readable summary); ads keep their video's details (the video itself is
-- never downloaded); a copied ad group keeps the settings it was copied from.

ALTER TABLE "meta_ads_ad_set"
    ADD COLUMN "budgetMicros" BIGINT,
    ADD COLUMN "budgetIsTotal" BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN "startDate" TEXT,
    ADD COLUMN "endDate" TEXT,
    ADD COLUMN "targeting" JSONB NOT NULL DEFAULT '{}';

ALTER TABLE "meta_ads_ad"
    ADD COLUMN "video" JSONB;

ALTER TABLE "ad_group"
    ADD COLUMN "importedSettings" JSONB;
