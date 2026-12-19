import type { DetailRow, MetaVideo } from '@/lib/importedSettings'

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
  /** Video ads: Meta-hosted links, never downloaded into Varaads. */
  video: MetaVideo | null
}

export interface MetaImportedAdSet {
  id: string
  name: string
  status: string
  optimizationGoal: string | null
  billingEvent: string | null
  bidStrategy: string | null
  budgetMicros: number | null
  budgetIsTotal: boolean
  startDate: string | null
  endDate: string | null
  /** Meta's full targeting as readable rows. */
  targeting: DetailRow[]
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

const DAY_MS = 86_400_000

/** Whole days from today (or the start date, if later) to the end date; 30 if there's no end. */
function daysToRun(row: MetaCampaignRow, now: Date): number {
  if (!row.endDate) return 30
  const start = Math.max(now.getTime(), row.startDate ? Date.parse(row.startDate) : 0)
  const days = Math.ceil((Date.parse(row.endDate) + DAY_MS - start) / DAY_MS)
  return Number.isFinite(days) && days > 0 ? days : 30
}

/**
 * A starting total budget for rupee accounts: Meta's total budget as it is, or
 * its daily budget × the days left until Meta's end date (× 30 with no end).
 */
export function suggestedMetaBudgetInr(
  row: MetaCampaignRow,
  currency: string,
  now = new Date(),
): number {
  if (currency !== 'INR' || row.budgetMicros === null) return 5000
  const rupees = row.budgetMicros / 1_000_000
  const total = row.budgetIsTotal ? rupees : rupees * daysToRun(row, now)
  return Math.max(500, Math.round(total))
}

export function metaBudgetLabel(amount: string, row: MetaCampaignRow): string {
  return row.budgetMicros === null ? '—' : `${amount}${row.budgetIsTotal ? ' total' : '/day'}`
}
