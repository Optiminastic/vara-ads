-- Publisher "Let's get you started" onboarding. Additive only.
ALTER TABLE "publisher"
  ADD COLUMN "onboardedAt"      TIMESTAMP(3),
  ADD COLUMN "termsAcceptedAt"  TIMESTAMP(3),
  ADD COLUMN "termsVersion"     TEXT,
  ADD COLUMN "paymentCountry"   TEXT,
  ADD COLUMN "wantsSuggestions" BOOLEAN;

-- Publishers that existed before this screen keep going straight to their
-- dashboard; only new sign-ups see it.
UPDATE "publisher" SET "onboardedAt" = "createdAt" WHERE "onboardedAt" IS NULL;
