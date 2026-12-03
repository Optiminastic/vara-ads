-- Additive: saved targeting audiences (DSP). New table only; no existing data touched.
CREATE TABLE "audience" (
    "id" TEXT NOT NULL,
    "advertiserId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "rules" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "audience_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "audience_advertiserId_createdAt_idx" ON "audience"("advertiserId", "createdAt");

ALTER TABLE "audience" ADD CONSTRAINT "audience_advertiserId_fkey"
    FOREIGN KEY ("advertiserId") REFERENCES "advertiser"("id") ON DELETE CASCADE ON UPDATE CASCADE;
