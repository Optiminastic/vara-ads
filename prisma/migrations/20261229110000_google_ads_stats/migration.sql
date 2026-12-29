-- Google Ads: daily results (last 90 days + today) per campaign and per ad group,
-- and 30-day keyword and search-term results, for the assistant and later checks.
-- Additive only: one new nullable column and three new tables.
ALTER TABLE "google_ads_account" ADD COLUMN "statsAt" TIMESTAMP(3);

-- Campaign rows have adGroupGoogleId = ''; ad group rows name their ad group.
CREATE TABLE "google_ads_daily_stat" (
    "accountId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "campaignGoogleId" TEXT NOT NULL,
    "adGroupGoogleId" TEXT NOT NULL DEFAULT '',
    "impressions" BIGINT NOT NULL DEFAULT 0,
    "clicks" BIGINT NOT NULL DEFAULT 0,
    "costMicros" BIGINT NOT NULL DEFAULT 0,
    "conversions" DOUBLE PRECISION NOT NULL DEFAULT 0,

    CONSTRAINT "google_ads_daily_stat_pkey" PRIMARY KEY ("accountId","campaignGoogleId","adGroupGoogleId","date")
);
CREATE INDEX "google_ads_daily_stat_accountId_date_idx" ON "google_ads_daily_stat"("accountId", "date");

CREATE TABLE "google_ads_keyword_stat" (
    "accountId" TEXT NOT NULL,
    "campaignGoogleId" TEXT NOT NULL,
    "adGroupGoogleId" TEXT NOT NULL,
    "criterionId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "matchType" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "impressions" BIGINT NOT NULL DEFAULT 0,
    "clicks" BIGINT NOT NULL DEFAULT 0,
    "costMicros" BIGINT NOT NULL DEFAULT 0,
    "conversions" DOUBLE PRECISION NOT NULL DEFAULT 0,

    CONSTRAINT "google_ads_keyword_stat_pkey" PRIMARY KEY ("accountId","adGroupGoogleId","criterionId")
);

CREATE TABLE "google_ads_search_term_stat" (
    "accountId" TEXT NOT NULL,
    "campaignGoogleId" TEXT NOT NULL,
    "adGroupGoogleId" TEXT NOT NULL,
    "searchTerm" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "impressions" BIGINT NOT NULL DEFAULT 0,
    "clicks" BIGINT NOT NULL DEFAULT 0,
    "costMicros" BIGINT NOT NULL DEFAULT 0,
    "conversions" DOUBLE PRECISION NOT NULL DEFAULT 0,

    CONSTRAINT "google_ads_search_term_stat_pkey" PRIMARY KEY ("accountId","adGroupGoogleId","searchTerm")
);

ALTER TABLE "google_ads_daily_stat" ADD CONSTRAINT "google_ads_daily_stat_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "google_ads_account"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "google_ads_keyword_stat" ADD CONSTRAINT "google_ads_keyword_stat_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "google_ads_account"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "google_ads_search_term_stat" ADD CONSTRAINT "google_ads_search_term_stat_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "google_ads_account"("id") ON DELETE CASCADE ON UPDATE CASCADE;
