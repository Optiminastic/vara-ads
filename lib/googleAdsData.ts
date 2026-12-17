import type { Prisma } from '@prisma/client'

import type {
  ImportedAccount,
  ImportedCampaignDetail,
  ImportedCampaignRow,
  ImportedLocation,
} from '@/components/google-ads/importedTypes'
import { prisma } from '@/lib/prisma'

// Never select the connection's refreshTokenEnc here: these loaders feed pages.
const CAMPAIGN_SELECT = {
  id: true,
  googleId: true,
  name: true,
  status: true,
  channelType: true,
  biddingStrategyType: true,
  budgetMicros: true,
  budgetPeriod: true,
  startDate: true,
  endDate: true,
  impressions: true,
  clicks: true,
  costMicros: true,
  conversions: true,
  copiedCampaignId: true,
  copiedAt: true,
  _count: { select: { adGroups: true } },
} satisfies Prisma.GoogleAdsCampaignSelect

type CampaignRecord = Prisma.GoogleAdsCampaignGetPayload<{ select: typeof CAMPAIGN_SELECT }>

function toRow(c: CampaignRecord): ImportedCampaignRow {
  return {
    id: c.id,
    googleId: c.googleId,
    name: c.name,
    status: c.status,
    channelType: c.channelType,
    biddingStrategyType: c.biddingStrategyType,
    budgetMicros: c.budgetMicros === null ? null : Number(c.budgetMicros),
    budgetPeriod: c.budgetPeriod,
    startDate: c.startDate,
    endDate: c.endDate,
    impressions: Number(c.impressions),
    clicks: Number(c.clicks),
    costMicros: Number(c.costMicros),
    conversions: c.conversions,
    copiedCampaignId: c.copiedCampaignId,
    copiedAt: c.copiedAt?.toISOString() ?? null,
    adGroupCount: c._count.adGroups,
  }
}

/** Imported accounts (switched on) and their campaigns, busiest first. */
export async function loadImportedAccounts(advertiserId: string): Promise<ImportedAccount[]> {
  const accounts = await prisma.googleAdsAccount.findMany({
    where: { importEnabled: true, connection: { advertiserId } },
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      customerId: true,
      currencyCode: true,
      lastSyncedAt: true,
      campaigns: { select: CAMPAIGN_SELECT, orderBy: [{ impressions: 'desc' }, { name: 'asc' }] },
    },
  })
  return accounts.map(a => ({
    id: a.id,
    name: a.name,
    customerId: a.customerId,
    currencyCode: a.currencyCode,
    lastSyncedAt: a.lastSyncedAt?.toISOString() ?? null,
    campaigns: a.campaigns.map(toRow),
  }))
}

function toLocations(value: unknown): ImportedLocation[] {
  if (!Array.isArray(value)) return []
  return value.flatMap(v => {
    const l = v as Partial<ImportedLocation>
    return typeof l.name === 'string'
      ? [{ name: l.name, countryCode: l.countryCode ?? '', negative: l.negative === true }]
      : []
  })
}

const DETAIL_SELECT = {
  ...CAMPAIGN_SELECT,
  locations: true,
  excludedDevices: true,
  account: { select: { name: true, currencyCode: true } },
  adGroups: {
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      status: true,
      type: true,
      ads: {
        orderBy: { googleId: 'asc' },
        select: {
          id: true,
          name: true,
          type: true,
          status: true,
          headlines: true,
          descriptions: true,
          finalUrls: true,
          imageUrl: true,
        },
      },
    },
  },
} satisfies Prisma.GoogleAdsCampaignSelect

/** One imported campaign with its ad groups and ads, only if it's this advertiser's. */
export async function loadImportedCampaign(
  id: string,
  advertiserId: string,
): Promise<ImportedCampaignDetail | null> {
  const c = await prisma.googleAdsCampaign.findFirst({
    where: { id, account: { connection: { advertiserId } } },
    select: DETAIL_SELECT,
  })
  if (!c) return null
  return {
    ...toRow(c),
    accountName: c.account.name,
    currencyCode: c.account.currencyCode,
    locations: toLocations(c.locations),
    excludedDevices: c.excludedDevices,
    adGroups: c.adGroups,
  }
}
