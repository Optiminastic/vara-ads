import type {
  CampaignStatus,
  MetricDaily,
  Targeting,
} from "@prisma/client"

export type MatchType = "geo" | "device"
export type TermStatus = "added" | "excluded"

export interface TermRow {
  term: string
  matchType: MatchType
  impressions: number
  clicks: number
  spendMicros: number
  conversions: number
  status: TermStatus
}

interface CampaignWithRels {
  id: string
  status: CampaignStatus
  targeting: Targeting | null
  metrics: Pick<MetricDaily, "impressions" | "clicks" | "spendMicros" | "conversions">[]
}

interface Totals {
  impressions: number
  clicks: number
  spend: number
  conversions: number
}

interface Bucket {
  matchType: MatchType
  status: TermStatus
  totals: Totals
}

/**
 * Build the search-terms table by fanning out each campaign's 30-day delivery
 * across the targeting "facets" that triggered it (geos and device types).
 * Each campaign's metrics are split evenly across its N facets so the column
 * totals match the campaign's actual delivery.
 */
export function buildSearchTerms(campaigns: CampaignWithRels[]): TermRow[] {
  const buckets = new Map<string, Bucket>()

  for (const c of campaigns) {
    const facets = collectFacets(c.targeting)
    if (facets.length === 0) continue

    const totals = c.metrics.reduce<Totals>(
      (acc, m) => ({
        impressions: acc.impressions + m.impressions,
        clicks: acc.clicks + m.clicks,
        spend: acc.spend + Number(m.spendMicros),
        conversions: acc.conversions + m.conversions,
      }),
      { impressions: 0, clicks: 0, spend: 0, conversions: 0 },
    )

    const status: TermStatus = c.status === "ACTIVE" ? "added" : "excluded"
    const share = 1 / facets.length

    for (const f of facets) {
      const key = `${f.matchType}:${f.term}`
      const b = buckets.get(key) ?? {
        matchType: f.matchType,
        status,
        totals: { impressions: 0, clicks: 0, spend: 0, conversions: 0 },
      }
      b.totals.impressions += Math.round(totals.impressions * share)
      b.totals.clicks += Math.round(totals.clicks * share)
      b.totals.spend += Math.round(totals.spend * share)
      b.totals.conversions += Math.round(totals.conversions * share)
      // Promote to "added" if any campaign using this term is active.
      if (status === "added") b.status = "added"
      buckets.set(key, b)
    }
  }

  const rows: TermRow[] = Array.from(buckets.entries()).map(([key, b]) => ({
    term: key.slice(key.indexOf(":") + 1),
    matchType: b.matchType,
    impressions: b.totals.impressions,
    clicks: b.totals.clicks,
    spendMicros: b.totals.spend,
    conversions: b.totals.conversions,
    status: b.status,
  }))

  return rows.sort((a, b) => b.spendMicros - a.spendMicros || b.impressions - a.impressions)
}

interface Facet {
  term: string
  matchType: MatchType
}

function collectFacets(t: Targeting | null): Facet[] {
  if (!t) return []
  const out: Facet[] = []
  for (const geo of t.geos) {
    out.push({ term: geo.toUpperCase(), matchType: "geo" })
  }
  for (const device of t.deviceTypes) {
    out.push({ term: device.charAt(0) + device.slice(1).toLowerCase(), matchType: "device" })
  }
  return out
}
