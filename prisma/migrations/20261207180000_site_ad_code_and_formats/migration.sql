-- Sites: ad-code verification and the site-wide ad formats ("By site" settings).
-- Additive only: existing sites keep their status; new columns start empty/off.
ALTER TABLE "publisher_site"
  ADD COLUMN "codeVerifiedAt" TIMESTAMP(3),
  ADD COLUMN "lastCheckedAt"  TIMESTAMP(3),
  ADD COLUMN "autoAds"        BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "adFormats"      TEXT[]  NOT NULL DEFAULT ARRAY[]::TEXT[];

ALTER TABLE "publisher_site" ADD CONSTRAINT "publisher_site_adFormats_check"
  CHECK ("adFormats" <@ ARRAY['SIDE_RAILS','ANCHOR','TOP_ANCHOR','VIGNETTE','IN_PAGE']::TEXT[]);
