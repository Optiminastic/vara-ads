/** One imported Meta campaign, as shown in Varaads (read-only). */
export interface MetaCampaignRow {
  id: string
  metaId: string
  name: string
  status: string
  objective: string
  bidStrategy: string | null
  budgetMicros: number | null
  budgetIsTotal: boolean
  startDate: string | null
  endDate: string | null
  impressions: number
  clicks: number
  costMicros: number
  conversions: number
  copiedCampaignId: string | null
  copiedAt: string | null
  adSetCount: number
}

export interface MetaImportedAccount {
  id: string
  name: string
  accountId: string
  currencyCode: string
  lastSyncedAt: string | null
  campaigns: MetaCampaignRow[]
}

export interface MetaCard {
  headline: string | null
  imageUrl: string | null
}

export interface MetaImportedAd {
  id: string
  name: string
  kind: string
  status: string
  headlines: string[]
  bodies: string[]
  linkUrl: string | null
  imageUrl: string | null
  width: number | null
  height: number | null
  cards: MetaCard[]
}

export interface MetaImportedAdSet {
  id: string
  name: string
  status: string
  optimizationGoal: string | null
  ads: MetaImportedAd[]
}

export interface MetaCampaignDetail extends MetaCampaignRow {
  accountName: string
  currencyCode: string
  locations: { name: string; countryCode: string; negative: boolean }[]
  excludedDevices: string[]
  unsupportedTargeting: string[]
  adSets: MetaImportedAdSet[]
}

/** A starting total budget: about 30 days of the Meta daily budget for rupee accounts. */
export function suggestedMetaBudgetInr(row: MetaCampaignRow, currency: string): number {
  if (currency !== 'INR' || row.budgetMicros === null || row.budgetIsTotal) return 5000
  return Math.max(500, Math.round((row.budgetMicros / 1_000_000) * 30))
}

export function metaBudgetLabel(amount: string, row: MetaCampaignRow): string {
  return row.budgetMicros === null ? '—' : `${amount}${row.budgetIsTotal ? ' total' : '/day'}`
}
