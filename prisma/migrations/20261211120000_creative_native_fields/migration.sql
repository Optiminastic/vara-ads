-- Audit #26: native ads carry a headline, description, button text, brand and logo.
-- Additive only: nullable columns, existing creatives are unchanged.
ALTER TABLE "creative" ADD COLUMN "headline" TEXT;
ALTER TABLE "creative" ADD COLUMN "description" TEXT;
ALTER TABLE "creative" ADD COLUMN "ctaText" TEXT;
ALTER TABLE "creative" ADD COLUMN "brandName" TEXT;
ALTER TABLE "creative" ADD COLUMN "logoUrl" TEXT;
