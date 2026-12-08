-- Assets given to a campaign or an ad group: either a whole folder (every
-- current and future file in it) or one specific file. Additive only.

CREATE TABLE "asset_assignment" (
    "id"           TEXT         NOT NULL,
    "advertiserId" TEXT         NOT NULL,
    "campaignId"   TEXT,
    "adGroupId"    TEXT,
    "folderId"     TEXT,
    "assetId"      TEXT,
    "createdAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "asset_assignment_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "asset_assignment_target_check" CHECK (num_nonnulls("campaignId", "adGroupId") = 1),
    CONSTRAINT "asset_assignment_source_check" CHECK (num_nonnulls("folderId", "assetId") = 1)
);
CREATE INDEX "asset_assignment_campaignId_idx" ON "asset_assignment"("campaignId");
CREATE INDEX "asset_assignment_adGroupId_idx" ON "asset_assignment"("adGroupId");
CREATE INDEX "asset_assignment_folderId_idx" ON "asset_assignment"("folderId");
CREATE INDEX "asset_assignment_assetId_idx" ON "asset_assignment"("assetId");
ALTER TABLE "asset_assignment" ADD CONSTRAINT "asset_assignment_advertiserId_fkey"
    FOREIGN KEY ("advertiserId") REFERENCES "advertiser"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "asset_assignment" ADD CONSTRAINT "asset_assignment_campaignId_fkey"
    FOREIGN KEY ("campaignId") REFERENCES "campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "asset_assignment" ADD CONSTRAINT "asset_assignment_adGroupId_fkey"
    FOREIGN KEY ("adGroupId") REFERENCES "ad_group"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "asset_assignment" ADD CONSTRAINT "asset_assignment_folderId_fkey"
    FOREIGN KEY ("folderId") REFERENCES "asset_folder"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "asset_assignment" ADD CONSTRAINT "asset_assignment_assetId_fkey"
    FOREIGN KEY ("assetId") REFERENCES "asset"("id") ON DELETE CASCADE ON UPDATE CASCADE;
