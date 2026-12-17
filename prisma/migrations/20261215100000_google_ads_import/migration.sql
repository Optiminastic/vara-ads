-- Google Ads read-only import. Additive only: new tables, nothing existing changes.
-- The refresh token is stored encrypted (AES-256-GCM) by the backend; the frontend never reads it.

CREATE TABLE "google_ads_connection" (
    "id" TEXT NOT NULL,
    "advertiserId" TEXT NOT NULL,
    "googleEmail" TEXT,
    "refreshTokenEnc" TEXT NOT NULL,
    "scope" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "lastError" TEXT,
    "connectedByUserId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "google_ads_connection_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "google_ads_connection_status_check" CHECK ("status" IN ('ACTIVE', 'NEEDS_RECONNECT'))
);
CREATE UNIQUE INDEX "google_ads_connection_advertiserId_key" ON "google_ads_connection"("advertiserId");
ALTER TABLE "google_ads_connection" ADD CONSTRAINT "google_ads_connection_advertiserId_fkey"
    FOREIGN KEY ("advertiserId") REFERENCES "advertiser"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- One-time sign-in states (10 minutes). Only a hash of the state is stored.
CREATE TABLE "google_ads_oauth_state" (
    "stateHash" TEXT NOT NULL,
    "advertiserId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "codeVerifier" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "google_ads_oauth_state_pkey" PRIMARY KEY ("stateHash")
);
ALTER TABLE "google_ads_oauth_state" ADD CONSTRAINT "google_ads_oauth_state_advertiserId_fkey"
    FOREIGN KEY ("advertiserId") REFERENCES "advertiser"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "google_ads_account" (
    "id" TEXT NOT NULL,
    "connectionId" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "loginCustomerId" TEXT,
    "name" TEXT NOT NULL,
    "currencyCode" TEXT NOT NULL,
    "timeZone" TEXT,
    "isTestAccount" BOOLEAN NOT NULL DEFAULT false,
    "importEnabled" BOOLEAN NOT NULL DEFAULT false,
    "lastSyncAttemptAt" TIMESTAMP(3),
    "lastSyncedAt" TIMESTAMP(3),
    "lastSyncError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "google_ads_account_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "google_ads_account_connectionId_customerId_key" ON "google_ads_account"("connectionId", "customerId");
ALTER TABLE "google_ads_account" ADD CONSTRAINT "google_ads_account_connectionId_fkey"
    FOREIGN KEY ("connectionId") REFERENCES "google_ads_connection"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "google_ads_campaign" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "googleId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "channelType" TEXT NOT NULL,
    "biddingStrategyType" TEXT NOT NULL,
    "budgetMicros" BIGINT,
    -- DAILY (budgetMicros is per day) or CUSTOM_PERIOD (budgetMicros is the total).
    "budgetPeriod" TEXT,
    "startDate" TEXT,
    "endDate" TEXT,
    "impressions" BIGINT NOT NULL DEFAULT 0,
    "clicks" BIGINT NOT NULL DEFAULT 0,
    "costMicros" BIGINT NOT NULL DEFAULT 0,
    "conversions" DOUBLE PRECISION NOT NULL DEFAULT 0,
    -- Targeted/excluded locations: [{"name","countryCode","negative"}].
    "locations" JSONB NOT NULL DEFAULT '[]',
    -- Google device types switched off (bid modifier 0), e.g. {TABLET}.
    "excludedDevices" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    -- The Varaads campaign last copied from this one (one-time copies).
    "copiedCampaignId" TEXT,
    "copiedAt" TIMESTAMP(3),
    CONSTRAINT "google_ads_campaign_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "google_ads_campaign_accountId_googleId_key" ON "google_ads_campaign"("accountId", "googleId");
ALTER TABLE "google_ads_campaign" ADD CONSTRAINT "google_ads_campaign_accountId_fkey"
    FOREIGN KEY ("accountId") REFERENCES "google_ads_account"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "google_ads_campaign" ADD CONSTRAINT "google_ads_campaign_copiedCampaignId_fkey"
    FOREIGN KEY ("copiedCampaignId") REFERENCES "campaign"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "google_ads_ad_group" (
    "id" TEXT NOT NULL,
    "campaignId" TEXT NOT NULL,
    "googleId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "cpcBidMicros" BIGINT,
    "cpmBidMicros" BIGINT,
    CONSTRAINT "google_ads_ad_group_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "google_ads_ad_group_campaignId_googleId_key" ON "google_ads_ad_group"("campaignId", "googleId");
ALTER TABLE "google_ads_ad_group" ADD CONSTRAINT "google_ads_ad_group_campaignId_fkey"
    FOREIGN KEY ("campaignId") REFERENCES "google_ads_campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "google_ads_ad" (
    "id" TEXT NOT NULL,
    "adGroupId" TEXT NOT NULL,
    "googleId" TEXT NOT NULL,
    "name" TEXT,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "headlines" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "descriptions" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "finalUrls" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "imageUrl" TEXT,
    "width" INTEGER,
    "height" INTEGER,
    "businessName" TEXT,
    "ctaText" TEXT,
    "longHeadline" TEXT,
    -- Google asset ids of a responsive display ad's images.
    "imageAssetIds" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "squareImageAssetIds" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "logoAssetIds" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    CONSTRAINT "google_ads_ad_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "google_ads_ad_adGroupId_googleId_key" ON "google_ads_ad"("adGroupId", "googleId");
ALTER TABLE "google_ads_ad" ADD CONSTRAINT "google_ads_ad_adGroupId_fkey"
    FOREIGN KEY ("adGroupId") REFERENCES "google_ads_ad_group"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "google_ads_asset" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "googleId" TEXT NOT NULL,
    "name" TEXT,
    "imageUrl" TEXT NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    CONSTRAINT "google_ads_asset_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "google_ads_asset_accountId_googleId_key" ON "google_ads_asset"("accountId", "googleId");
ALTER TABLE "google_ads_asset" ADD CONSTRAINT "google_ads_asset_accountId_fkey"
    FOREIGN KEY ("accountId") REFERENCES "google_ads_account"("id") ON DELETE CASCADE ON UPDATE CASCADE;
