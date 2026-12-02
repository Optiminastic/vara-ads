-- Remove all Web3 features and move money from USD/USDC cents to INR micros.
--
-- Money conversion: 1 ₹ = 1,000,000 micros. Existing amounts were stored in
-- USD(C) cents; they are converted at a fixed 85 INR/USD so dev/test data
-- keeps realistic magnitudes:  micros = cents * 850000.
-- (No real money exists yet: deposits were Sepolia testnet USDC.)

-- ---------------------------------------------------------------- enums ----

-- AdFormat: drop WALLET_CONTEXTUAL (→ BANNER)
CREATE TYPE "AdFormat_new" AS ENUM ('BANNER', 'NATIVE', 'INTERSTITIAL', 'VIDEO');
ALTER TABLE "placement" ALTER COLUMN "format" TYPE "AdFormat_new"
  USING (CASE "format"::text WHEN 'WALLET_CONTEXTUAL' THEN 'BANNER' ELSE "format"::text END)::"AdFormat_new";
DROP TYPE "AdFormat";
ALTER TYPE "AdFormat_new" RENAME TO "AdFormat";

-- AdType: drop WALLET_CONTEXTUAL / TOKEN_GATED / CATALOG_NFT (→ STATIC_DISPLAY)
CREATE TYPE "AdType_new" AS ENUM ('STATIC_DISPLAY', 'RESPONSIVE_DISPLAY', 'VIDEO_IN_STREAM', 'VIDEO_OUTSTREAM', 'VIDEO_REWARDED', 'NATIVE', 'APP_INSTALL', 'INTERSTITIAL', 'HTML5');
ALTER TABLE "ad" ALTER COLUMN "type" TYPE "AdType_new"
  USING (CASE WHEN "type"::text IN ('WALLET_CONTEXTUAL', 'TOKEN_GATED', 'CATALOG_NFT') THEN 'STATIC_DISPLAY' ELSE "type"::text END)::"AdType_new";
DROP TYPE "AdType";
ALTER TYPE "AdType_new" RENAME TO "AdType";

-- AttrEventType: WALLET_CONNECT / ON_CHAIN_CONV → CONVERSION
CREATE TYPE "AttrEventType_new" AS ENUM ('IMPRESSION', 'CLICK', 'CONVERSION');
ALTER TABLE "attribution_event" ALTER COLUMN "eventType" TYPE "AttrEventType_new"
  USING (CASE WHEN "eventType"::text IN ('WALLET_CONNECT', 'ON_CHAIN_CONV') THEN 'CONVERSION' ELSE "eventType"::text END)::"AttrEventType_new";
DROP TYPE "AttrEventType";
ALTER TYPE "AttrEventType_new" RENAME TO "AttrEventType";

-- InventoryCategory: DEFI → FINANCE, NFT → ENTERTAINMENT, plus new categories
CREATE TYPE "InventoryCategory_new" AS ENUM ('NEWS', 'ENTERTAINMENT', 'GAMING', 'FINANCE', 'TECHNOLOGY', 'EDUCATION', 'SPORTS', 'LIFESTYLE', 'SHOPPING', 'SOCIAL', 'TOOLS', 'OTHER');
ALTER TABLE "publisher" ALTER COLUMN "category" DROP DEFAULT;
ALTER TABLE "publisher" ALTER COLUMN "category" TYPE "InventoryCategory_new"
  USING (CASE "category"::text WHEN 'DEFI' THEN 'FINANCE' WHEN 'NFT' THEN 'ENTERTAINMENT' ELSE "category"::text END)::"InventoryCategory_new";
DROP TYPE "InventoryCategory";
ALTER TYPE "InventoryCategory_new" RENAME TO "InventoryCategory";
ALTER TABLE "publisher" ALTER COLUMN "category" SET DEFAULT 'OTHER';

-- Objective: WALLET_CONNECTS → TRAFFIC, ON_CHAIN_CONVERSION → CONVERSIONS, TOKEN_HOLDERS → AWARENESS
CREATE TYPE "Objective_new" AS ENUM ('AWARENESS', 'TRAFFIC', 'CONVERSIONS');
ALTER TABLE "campaign" ALTER COLUMN "objective" TYPE "Objective_new"
  USING (CASE "objective"::text
    WHEN 'WALLET_CONNECTS' THEN 'TRAFFIC'
    WHEN 'ON_CHAIN_CONVERSION' THEN 'CONVERSIONS'
    WHEN 'TOKEN_HOLDERS' THEN 'AWARENESS'
    ELSE "objective"::text END)::"Objective_new";
DROP TYPE "Objective";
ALTER TYPE "Objective_new" RENAME TO "Objective";

-- Vertical: crypto verticals → general business verticals
CREATE TYPE "Vertical_new" AS ENUM ('ECOMMERCE', 'FINANCE', 'EDUCATION', 'TECHNOLOGY', 'GAMING', 'ENTERTAINMENT', 'TRAVEL', 'HEALTH', 'REAL_ESTATE', 'AUTOMOTIVE', 'FOOD', 'OTHER');
ALTER TABLE "campaign" ALTER COLUMN "vertical" TYPE "Vertical_new"
  USING (CASE "vertical"::text
    WHEN 'TOKEN_LAUNCH' THEN 'FINANCE'
    WHEN 'DEFI' THEN 'FINANCE'
    WHEN 'NFT_DROP' THEN 'ENTERTAINMENT'
    WHEN 'DAPP_GROWTH' THEN 'TECHNOLOGY'
    ELSE "vertical"::text END)::"Vertical_new";
DROP TYPE "Vertical";
ALTER TYPE "Vertical_new" RENAME TO "Vertical";

-- WalletTxType: PERMIT2_RECHARGE → DEPOSIT
CREATE TYPE "WalletTxType_new" AS ENUM ('DEPOSIT', 'AD_SPEND', 'REFUND', 'WITHDRAWAL');
ALTER TABLE "wallet_transaction" ALTER COLUMN "type" TYPE "WalletTxType_new"
  USING (CASE "type"::text WHEN 'PERMIT2_RECHARGE' THEN 'DEPOSIT' ELSE "type"::text END)::"WalletTxType_new";
DROP TYPE "WalletTxType";
ALTER TYPE "WalletTxType_new" RENAME TO "WalletTxType";

-- ------------------------------------------------------- web3-only tables ----
DROP TABLE "deposit";
DROP TABLE "permit2_authorization";
DROP TABLE "wallet_segment";

-- -------------------------------------------------------- web3 columns ----
ALTER TABLE "advertiser"
  DROP COLUMN "primaryWalletAddress",
  DROP COLUMN "supportedChains",
  DROP COLUMN "contractAddrs",
  DROP COLUMN "tokenContracts",
  DROP COLUMN "nftContracts",
  DROP COLUMN "treasuryWallets",
  DROP COLUMN "campaignWallets",
  DROP COLUMN "chain";

ALTER TABLE "asset" DROP COLUMN "gatedByContract", DROP COLUMN "gatedByMinHold";
ALTER TABLE "creative" DROP COLUMN "walletConnectCta";
ALTER TABLE "placement" DROP COLUMN "chains";

ALTER TABLE "targeting"
  DROP COLUMN "chains",
  DROP COLUMN "segmentIds",
  DROP COLUMN "minWalletAgeDays",
  DROP COLUMN "minPortfolioUsdCents",
  DROP COLUMN "holdsAnyContract",
  DROP COLUMN "excludesContracts";

ALTER TABLE "ad_group_targeting"
  DROP COLUMN "chains",
  DROP COLUMN "segmentIds",
  DROP COLUMN "holdsAnyContract",
  DROP COLUMN "excludesContracts";

ALTER TABLE "wallet"
  DROP COLUMN "autoRechargeEnabled",
  DROP COLUMN "rechargeThresholdCents",
  DROP COLUMN "preferredRechargeAmountCents";

ALTER TABLE "wallet_transaction" DROP COLUMN "depositId";
ALTER TABLE "wallet_transaction" RENAME COLUMN "txHash" TO "reference";

ALTER TABLE "publisher_wallet"
  DROP COLUMN "payoutAddress",
  DROP COLUMN "payoutChain",
  DROP COLUMN "payoutNetwork";

DROP INDEX "payout_txHash_key";
ALTER TABLE "payout" DROP COLUMN "chain", DROP COLUMN "network", DROP COLUMN "toAddress";
ALTER TABLE "payout" RENAME COLUMN "txHash" TO "reference";
CREATE UNIQUE INDEX "payout_reference_key" ON "payout"("reference");

-- Conversions replace wallet connects / on-chain conversions.
ALTER TABLE "metric_daily" RENAME COLUMN "onChainConvs" TO "conversions";
ALTER TABLE "metric_daily" DROP COLUMN "walletConnects";
ALTER TABLE "ad_metric_daily" RENAME COLUMN "onChainConvs" TO "conversions";
ALTER TABLE "ad_metric_daily" DROP COLUMN "walletConnects";

ALTER TABLE "campaign" RENAME COLUMN "frequencyCapPerWallet" TO "frequencyCapPerUser";
ALTER TABLE "campaign" DROP COLUMN "conversionContract", DROP COLUMN "conversionEvent";

-- Attribution events are keyed by an anonymous visitor hash, not a wallet.
DROP INDEX "attribution_event_walletHash_idx";
ALTER TABLE "attribution_event" RENAME COLUMN "walletHash" TO "visitorHash";
ALTER TABLE "attribution_event" DROP COLUMN "txHash", DROP COLUMN "chain";
CREATE INDEX "attribution_event_visitorHash_idx" ON "attribution_event"("visitorHash");

-- ------------------------------------------- money: cents → INR micros ----
-- Rename, widen to BIGINT, then scale. 850000 = 85 INR/USD × 10,000 micros/cent.
CREATE FUNCTION pg_temp.to_micros(tbl text, old_col text, new_col text) RETURNS void AS $$
BEGIN
  EXECUTE format('ALTER TABLE %I RENAME COLUMN %I TO %I', tbl, old_col, new_col);
  EXECUTE format('ALTER TABLE %I ALTER COLUMN %I TYPE BIGINT USING (%I::bigint * 850000)', tbl, new_col, new_col);
END;
$$ LANGUAGE plpgsql;

SELECT pg_temp.to_micros('wallet', 'balanceUsdcCents', 'balanceMicros');
SELECT pg_temp.to_micros('wallet', 'pendingUsdcCents', 'pendingMicros');
SELECT pg_temp.to_micros('wallet', 'reservedUsdcCents', 'reservedMicros');
SELECT pg_temp.to_micros('wallet', 'totalDepositedUsdcCents', 'totalDepositedMicros');
SELECT pg_temp.to_micros('wallet', 'totalSpentUsdcCents', 'totalSpentMicros');
SELECT pg_temp.to_micros('wallet_transaction', 'amountUsdcCents', 'amountMicros');
SELECT pg_temp.to_micros('placement', 'floorPriceUsdcCents', 'floorCpmMicros');
SELECT pg_temp.to_micros('publisher_wallet', 'availableUsdcCents', 'availableMicros');
SELECT pg_temp.to_micros('publisher_wallet', 'pendingUsdcCents', 'pendingMicros');
SELECT pg_temp.to_micros('publisher_wallet', 'lifetimeEarnedUsdcCents', 'lifetimeEarnedMicros');
SELECT pg_temp.to_micros('publisher_wallet', 'lifetimePaidUsdcCents', 'lifetimePaidMicros');
SELECT pg_temp.to_micros('publisher_earning', 'grossUsdcCents', 'grossMicros');
SELECT pg_temp.to_micros('publisher_earning', 'feeUsdcCents', 'feeMicros');
SELECT pg_temp.to_micros('publisher_earning', 'netUsdcCents', 'netMicros');
SELECT pg_temp.to_micros('publisher_statement', 'grossUsdcCents', 'grossMicros');
SELECT pg_temp.to_micros('publisher_statement', 'feeUsdcCents', 'feeMicros');
SELECT pg_temp.to_micros('publisher_statement', 'netUsdcCents', 'netMicros');
SELECT pg_temp.to_micros('payout', 'amountUsdcCents', 'amountMicros');
SELECT pg_temp.to_micros('payout', 'feeUsdcCents', 'feeMicros');
SELECT pg_temp.to_micros('campaign', 'budgetUsdCents', 'budgetMicros');
SELECT pg_temp.to_micros('campaign', 'reservedUsdcCents', 'reservedMicros');
SELECT pg_temp.to_micros('campaign', 'spentUsdcCents', 'spentMicros');
SELECT pg_temp.to_micros('campaign', 'dailyCapUsdCents', 'dailyCapMicros');
SELECT pg_temp.to_micros('campaign', 'bidUsdCents', 'bidMicros');
SELECT pg_temp.to_micros('ad_group', 'bidUsdCents', 'bidMicros');
SELECT pg_temp.to_micros('ad_group', 'dailyCapUsdCents', 'dailyCapMicros');
SELECT pg_temp.to_micros('metric_daily', 'spendUsdCents', 'spendMicros');
SELECT pg_temp.to_micros('ad_metric_daily', 'spendUsdcCents', 'spendMicros');
SELECT pg_temp.to_micros('ad_metric_daily', 'revenueUsdcCents', 'revenueMicros');
SELECT pg_temp.to_micros('attribution_event', 'valueUsdCents', 'valueMicros');

-- Web3-only enum types (no columns use them any more).
DROP TYPE "Chain";
DROP TYPE "DepositNetwork";
DROP TYPE "DepositStatus";
DROP TYPE "Permit2AuthStatus";
