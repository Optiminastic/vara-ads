import { z } from 'zod'

/** One imported Google Ads campaign, as shown in Varaads (read-only). */
export interface ImportedCampaignRow {
  id: string
  googleId: string
  name: string
  status: string
  channelType: string
  biddingStrategyType: string
  budgetMicros: number | null
  budgetPeriod: string | null
  startDate: string | null
  endDate: string | null
  impressions: number
  clicks: number
  costMicros: number
  conversions: number
  copiedCampaignId: string | null
  copiedAt: string | null
  adGroupCount: number
}

export interface ImportedAccount {
  id: string
  name: string
  customerId: string
  currencyCode: string
  lastSyncedAt: string | null
  campaigns: ImportedCampaignRow[]
}

export interface ImportedAd {
  id: string
  name: string | null
  type: string
  status: string
  headlines: string[]
  descriptions: string[]
  finalUrls: string[]
  imageUrl: string | null
}

export interface ImportedAdGroup {
  id: string
  name: string
  status: string
  type: string
  ads: ImportedAd[]
}

export interface ImportedLocation {
  name: string
  countryCode: string
  negative: boolean
}

export interface ImportedCampaignDetail extends ImportedCampaignRow {
  accountName: string
  currencyCode: string
  locations: ImportedLocation[]
  excludedDevices: string[]
  adGroups: ImportedAdGroup[]
}

export const CopyResultSchema = z.object({
  campaignId: z.string(),
  adGroups: z.number(),
  ads: z.number(),
  notes: z.array(z.string()),
})

export type CopyResult = z.infer<typeof CopyResultSchema>

export const CopyFormSchema = z.object({
  vertical: z.string().min(1, 'Pick an industry'),
  budgetInr: z.coerce
    .number({ invalid_type_error: 'Enter a budget' })
    .min(500, 'Minimum ₹500')
    .max(100_000_000, 'Maximum ₹10,00,00,000'),
})

export type CopyFormInput = z.input<typeof CopyFormSchema>
export type CopyFormValues = z.output<typeof CopyFormSchema>

/** Search campaigns are text ads with keywords, which Varaads can't run. */
export function isSearchCampaign(row: Pick<ImportedCampaignRow, 'channelType'>): boolean {
  return row.channelType === 'SEARCH'
}

/** A starting total budget: about 30 days of the Google daily budget for rupee accounts. */
export function suggestedBudgetInr(row: ImportedCampaignRow, currency: string): number {
  if (currency !== 'INR' || row.budgetMicros === null || row.budgetPeriod === 'CUSTOM_PERIOD')
    return 5000
  return Math.max(500, Math.round((row.budgetMicros / 1_000_000) * 30))
}
