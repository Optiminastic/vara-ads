-- In-article ad units: look settings (font and colours). NULL = Varaads-optimized.
-- Additive only: existing placements are unchanged.
ALTER TABLE "placement" ADD COLUMN "style" JSONB;
