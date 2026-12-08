-- Lets a campaign reuse creatives made in other campaigns of the same
-- advertiser. A creative still belongs to the campaign it was created in
-- ("creative"."campaignId"); this table only adds extra campaigns. Additive only.

CREATE TABLE "campaign_creative" (
    "id"         TEXT         NOT NULL,
    "campaignId" TEXT         NOT NULL,
    "creativeId" TEXT         NOT NULL,
    "createdAt"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "campaign_creative_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "campaign_creative_campaignId_creativeId_key" ON "campaign_creative"("campaignId", "creativeId");
CREATE INDEX "campaign_creative_creativeId_idx" ON "campaign_creative"("creativeId");
ALTER TABLE "campaign_creative" ADD CONSTRAINT "campaign_creative_campaignId_fkey"
    FOREIGN KEY ("campaignId") REFERENCES "campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "campaign_creative" ADD CONSTRAINT "campaign_creative_creativeId_fkey"
    FOREIGN KEY ("creativeId") REFERENCES "creative"("id") ON DELETE CASCADE ON UPDATE CASCADE;
