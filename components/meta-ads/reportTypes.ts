import type { MetaRange } from '@/lib/metaDateRange'

import type { MetaCampaignRow } from './importedTypes'

/** Results added up over the chosen days, in the account currency. */
export interface MetaStats {
  impressions: number
  clicks: number
  costMicros: number
  conversions: number
}

export const NO_STATS: MetaStats = { impressions: 0, clicks: 0, costMicros: 0, conversions: 0 }

export type MetaTab = 'campaigns' | 'adsets' | 'ads'

export function parseMetaTab(v: string | undefined): MetaTab {
  return v === 'adsets' || v === 'ads' ? v : 'campaigns'
}

export interface MetaReportCampaign extends MetaCampaignRow {
  /** null: daily results not imported yet. */
  stats: MetaStats | null
}

export interface MetaReportAdSet {
  id: string
  name: string
  status: string
  optimizationGoal: string | null
  budgetMicros: number | null
  budgetIsTotal: boolean
  campaignId: string
  campaignName: string
  stats: MetaStats | null
}

export interface MetaReportAd {
  id: string
  name: string
  kind: string
  status: string
  /** A Meta-hosted still: the image, video thumbnail or first card. */
  thumbUrl: string | null
  adSetName: string
  campaignId: string
  campaignName: string
  stats: MetaStats | null
}

export interface MetaReportAccount {
  id: string
  name: string
  accountId: string
  currencyCode: string
  lastSyncedAt: string | null
  /** The days shown, in this account's time zone. */
  range: MetaRange
  hasDaily: boolean
  campaigns: MetaReportCampaign[]
  adSets: MetaReportAdSet[]
  ads: MetaReportAd[]
}
