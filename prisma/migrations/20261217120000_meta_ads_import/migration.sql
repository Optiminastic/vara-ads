-- Meta Ads read-only import. Additive only: new tables, nothing existing changes.
-- The long-lived Meta token is stored encrypted (AES-256-GCM) by the backend;
-- the frontend never reads it.

CREATE TABLE "meta_ads_connection" (
    "id" TEXT NOT NULL,
    "advertiserId" TEXT NOT NULL,
    "metaUserId" TEXT,
    "metaUserName" TEXT,
    "accessTokenEnc" TEXT NOT NULL,
    "tokenExpiresAt" TIMESTAMP(3),
    "scope" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "lastError" TEXT,
    "connectedByUserId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "meta_ads_connection_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "meta_ads_connection_status_check" CHECK ("status" IN ('ACTIVE', 'NEEDS_RECONNECT'))
);
CREATE UNIQUE INDEX "meta_ads_connection_advertiserId_key" ON "meta_ads_connection"("advertiserId");
ALTER TABLE "meta_ads_connection" ADD CONSTRAINT "meta_ads_connection_advertiserId_fkey"
    FOREIGN KEY ("advertiserId") REFERENCES "advertiser"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- One-time sign-in states (10 minutes). Only a hash of the state is stored.
CREATE TABLE "meta_ads_oauth_state" (
    "stateHash" TEXT NOT NULL,
    "advertiserId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "composioAccountId" TEXT,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "meta_ads_oauth_state_pkey" PRIMARY KEY ("stateHash")
);
ALTER TABLE "meta_ads_oauth_state" ADD CONSTRAINT "meta_ads_oauth_state_advertiserId_fkey"
    FOREIGN KEY ("advertiserId") REFERENCES "advertiser"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "meta_ads_account" (
    "id" TEXT NOT NULL,
    "connectionId" TEXT NOT NULL,
    -- Meta's numeric ad account id (without "act_").
    "accountId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "currencyCode" TEXT NOT NULL,
    "timeZone" TEXT,
    -- ACTIVE, DISABLED, UNPAID, IN_REVIEW, CLOSED or OTHER.
    "accountStatus" TEXT NOT NULL,
    "businessName" TEXT,
    "importEnabled" BOOLEAN NOT NULL DEFAULT false,
    "lastSyncAttemptAt" TIMESTAMP(3),
    "lastSyncedAt" TIMESTAMP(3),
    "lastSyncError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "meta_ads_account_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "meta_ads_account_connectionId_accountId_key" ON "meta_ads_account"("connectionId", "accountId");
ALTER TABLE "meta_ads_account" ADD CONSTRAINT "meta_ads_account_connectionId_fkey"
    FOREIGN KEY ("connectionId") REFERENCES "meta_ads_connection"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "meta_ads_campaign" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "metaId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "objective" TEXT NOT NULL,
    "bidStrategy" TEXT,
    -- Campaign budget, or the ad sets' budgets added up (micros, account currency).
    "budgetMicros" BIGINT,
    -- true: budgetMicros is for the whole run; false: per day.
    "budgetIsTotal" BOOLEAN NOT NULL DEFAULT false,
    "startDate" TEXT,
    "endDate" TEXT,
    "impressions" BIGINT NOT NULL DEFAULT 0,
    "clicks" BIGINT NOT NULL DEFAULT 0,
    "costMicros" BIGINT NOT NULL DEFAULT 0,
    "conversions" DOUBLE PRECISION NOT NULL DEFAULT 0,
    -- Locations of all its ad sets: [{"name","countryCode","negative"}].
    "locations" JSONB NOT NULL DEFAULT '[]',
    -- Device types every ad set leaves out, e.g. {DESKTOP}.
    "excludedDevices" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    -- Targeting Varaads can't copy, in words (e.g. "ages 25–44").
    "unsupportedTargeting" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "copiedCampaignId" TEXT,
    "copiedAt" TIMESTAMP(3),
    CONSTRAINT "meta_ads_campaign_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "meta_ads_campaign_accountId_metaId_key" ON "meta_ads_campaign"("accountId", "metaId");
ALTER TABLE "meta_ads_campaign" ADD CONSTRAINT "meta_ads_campaign_accountId_fkey"
    FOREIGN KEY ("accountId") REFERENCES "meta_ads_account"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "meta_ads_campaign" ADD CONSTRAINT "meta_ads_campaign_copiedCampaignId_fkey"
    FOREIGN KEY ("copiedCampaignId") REFERENCES "campaign"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "meta_ads_ad_set" (
    "id" TEXT NOT NULL,
    "campaignId" TEXT NOT NULL,
    "metaId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "optimizationGoal" TEXT,
    "billingEvent" TEXT,
    "bidStrategy" TEXT,
    "bidAmountMicros" BIGINT,
    CONSTRAINT "meta_ads_ad_set_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "meta_ads_ad_set_campaignId_metaId_key" ON "meta_ads_ad_set"("campaignId", "metaId");
ALTER TABLE "meta_ads_ad_set" ADD CONSTRAINT "meta_ads_ad_set_campaignId_fkey"
    FOREIGN KEY ("campaignId") REFERENCES "meta_ads_campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "meta_ads_ad" (
    "id" TEXT NOT NULL,
    "adSetId" TEXT NOT NULL,
    "metaId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    -- IMAGE, CAROUSEL, VIDEO, CATALOG or POST.
    "kind" TEXT NOT NULL,
    "headlines" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "bodies" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "descriptions" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "linkUrl" TEXT,
    "ctaType" TEXT,
    "imageUrl" TEXT,
    "width" INTEGER,
    "height" INTEGER,
    "pageName" TEXT,
    "logoUrl" TEXT,
    -- Carousel cards: [{"headline","description","link","imageUrl","width","height"}].
    "cards" JSONB NOT NULL DEFAULT '[]',
    CONSTRAINT "meta_ads_ad_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "meta_ads_ad_adSetId_metaId_key" ON "meta_ads_ad"("adSetId", "metaId");
ALTER TABLE "meta_ads_ad" ADD CONSTRAINT "meta_ads_ad_adSetId_fkey"
    FOREIGN KEY ("adSetId") REFERENCES "meta_ads_ad_set"("id") ON DELETE CASCADE ON UPDATE CASCADE;
