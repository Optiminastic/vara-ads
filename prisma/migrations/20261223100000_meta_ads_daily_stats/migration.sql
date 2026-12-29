-- Meta Ads: daily results per ad (last 90 days + today), for the date filter.
-- Additive only: one new nullable column and one new table.
ALTER TABLE "meta_ads_account" ADD COLUMN "dailyStatsAt" TIMESTAMP(3);

CREATE TABLE "meta_ads_daily_stat" (
    "accountId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "campaignMetaId" TEXT NOT NULL,
    "adSetMetaId" TEXT NOT NULL,
    "adMetaId" TEXT NOT NULL,
    "impressions" BIGINT NOT NULL DEFAULT 0,
    "clicks" BIGINT NOT NULL DEFAULT 0,
    "costMicros" BIGINT NOT NULL DEFAULT 0,
    "conversions" DOUBLE PRECISION NOT NULL DEFAULT 0,

    CONSTRAINT "meta_ads_daily_stat_pkey" PRIMARY KEY ("accountId","adMetaId","date")
);

CREATE INDEX "meta_ads_daily_stat_accountId_date_idx" ON "meta_ads_daily_stat"("accountId", "date");

ALTER TABLE "meta_ads_daily_stat" ADD CONSTRAINT "meta_ads_daily_stat_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "meta_ads_account"("id") ON DELETE CASCADE ON UPDATE CASCADE;
