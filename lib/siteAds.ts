import type { PublisherSite } from '@prisma/client'

import { type SiteAdsRow, toSiteAdFormats } from '@/components/ssp/site-ads/types'

/** Prisma site row -> the shape the By site tab and preview use. */
export function toSiteAdsRow(s: PublisherSite): SiteAdsRow {
  return {
    id: s.id,
    domain: s.domain,
    url: s.url,
    codeVerified: s.codeVerifiedAt !== null,
    autoAds: s.autoAds,
    formats: toSiteAdFormats(s.adFormats),
  }
}
