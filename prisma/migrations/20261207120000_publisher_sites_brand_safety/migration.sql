-- SSP "Sites" and "Brand safety" pages. Additive only.
CREATE TABLE "publisher_site" (
  "id"          TEXT NOT NULL,
  "publisherId" TEXT NOT NULL,
  "domain"      TEXT NOT NULL,
  "url"         TEXT NOT NULL,
  "status"      TEXT NOT NULL DEFAULT 'GETTING_READY',
  "createdAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "publisher_site_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "publisher_site_status_check" CHECK ("status" IN ('GETTING_READY', 'READY', 'NEEDS_ATTENTION'))
);
CREATE UNIQUE INDEX "publisher_site_publisherId_domain_key" ON "publisher_site"("publisherId", "domain");
ALTER TABLE "publisher_site" ADD CONSTRAINT "publisher_site_publisherId_fkey"
  FOREIGN KEY ("publisherId") REFERENCES "publisher"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Each publisher's existing main site becomes its first site.
INSERT INTO "publisher_site" ("id", "publisherId", "domain", "url")
SELECT 'site_' || p."id",
       p."id",
       lower(regexp_replace(regexp_replace(p."primaryUrl", '^https?://(www\.)?', '', 'i'), '[/?#:].*$', '')),
       p."primaryUrl"
FROM "publisher" p
WHERE p."primaryUrl" IS NOT NULL AND p."primaryUrl" ~* '^https?://[^/]+\.[^/]+'
ON CONFLICT DO NOTHING;

CREATE TABLE "publisher_brand_safety" (
  "publisherId"      TEXT NOT NULL,
  "blockedVerticals" "Vertical"[] NOT NULL DEFAULT ARRAY[]::"Vertical"[],
  "blockedDomains"   TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "updatedAt"        TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "publisher_brand_safety_pkey" PRIMARY KEY ("publisherId")
);
ALTER TABLE "publisher_brand_safety" ADD CONSTRAINT "publisher_brand_safety_publisherId_fkey"
  FOREIGN KEY ("publisherId") REFERENCES "publisher"("id") ON DELETE CASCADE ON UPDATE CASCADE;
