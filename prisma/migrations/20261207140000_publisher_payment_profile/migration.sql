-- SSP Home "Tell us about you": the payee's name and address. Additive only.
CREATE TABLE "publisher_payment_profile" (
  "publisherId"  TEXT NOT NULL,
  "accountType"  TEXT NOT NULL,
  "name"         TEXT NOT NULL,
  "addressLine1" TEXT NOT NULL,
  "addressLine2" TEXT,
  "city"         TEXT NOT NULL,
  "postalCode"   TEXT NOT NULL,
  "state"        TEXT NOT NULL,
  "phone"        TEXT,
  "createdAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "publisher_payment_profile_pkey" PRIMARY KEY ("publisherId"),
  CONSTRAINT "publisher_payment_profile_type_check" CHECK ("accountType" IN ('INDIVIDUAL', 'ORGANIZATION'))
);
ALTER TABLE "publisher_payment_profile" ADD CONSTRAINT "publisher_payment_profile_publisherId_fkey"
  FOREIGN KEY ("publisherId") REFERENCES "publisher"("id") ON DELETE CASCADE ON UPDATE CASCADE;
