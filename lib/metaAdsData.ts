import type { Prisma } from '@prisma/client'

import type {
  MetaCampaignDetail,
  MetaCampaignRow,
  MetaCard,
  MetaImportedAccount,
} from '@/components/meta-ads/importedTypes'
import { parseTargetingRows, parseVideo } from '@/lib/importedSettings'
import { prisma } from '@/lib/prisma'

// Never select the connection's accessTokenEnc here: these loaders feed pages.
const CAMPAIGN_SELECT = {
  id: true,
  metaId: true,
  name: true,
  status: true,
  objective: true,
  bidStrategy: true,
  budgetMicros: true,
  budgetIsTotal: true,
  startDate: true,
  endDate: true,
  impressions: true,
  clicks: true,
  costMicros: true,
  conversions: true,
  copiedCampaignId: true,
  copiedAt: true,
  _count: { select: { adSets: true } },
} satisfies Prisma.MetaAdsCampaignSelect

type CampaignRecord = Prisma.MetaAdsCampaignGetPayload<{ select: typeof CAMPAIGN_SELECT }>

function toRow(c: CampaignRecord): MetaCampaignRow {
  return {
    id: c.id,
    metaId: c.metaId,
    name: c.name,
    status: c.status,
    objective: c.objective,
    bidStrategy: c.bidStrategy,
    budgetMicros: c.budgetMicros === null ? null : Number(c.budgetMicros),
    budgetIsTotal: c.budgetIsTotal,
    startDate: c.startDate,
    endDate: c.endDate,
    impressions: Number(c.impressions),
    clicks: Number(c.clicks),
    costMicros: Number(c.costMicros),
    conversions: c.conversions,
    copiedCampaignId: c.copiedCampaignId,
    copiedAt: c.copiedAt?.toISOString() ?? null,
    adSetCount: c._count.adSets,
  }
}

/** Imported ad accounts (switched on) and their campaigns, busiest first. */
export async function loadMetaAccounts(advertiserId: string): Promise<MetaImportedAccount[]> {
  const accounts = await prisma.metaAdsAccount.findMany({
    where: { importEnabled: true, connection: { advertiserId } },
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      accountId: true,
      currencyCode: true,
      lastSyncedAt: true,
      campaigns: { select: CAMPAIGN_SELECT, orderBy: [{ impressions: 'desc' }, { name: 'asc' }] },
    },
  })
  return accounts.map(a => ({
    id: a.id,
    name: a.name,
    accountId: a.accountId,
    currencyCode: a.currencyCode,
    lastSyncedAt: a.lastSyncedAt?.toISOString() ?? null,
    campaigns: a.campaigns.map(toRow),
  }))
}

function toLocations(value: unknown): MetaCampaignDetail['locations'] {
  if (!Array.isArray(value)) return []
  return value.flatMap(v => {
    const l = v as { name?: unknown; countryCode?: unknown; negative?: unknown }
    return typeof l.name === 'string'
      ? [
          {
            name: l.name,
            countryCode: typeof l.countryCode === 'string' ? l.countryCode : '',
            negative: l.negative === true,
          },
        ]
      : []
  })
}

function toCards(value: unknown): MetaCard[] {
  if (!Array.isArray(value)) return []
  return value.map(v => {
    const c = v as { headline?: unknown; imageUrl?: unknown }
    return {
      headline: typeof c.headline === 'string' ? c.headline : null,
      imageUrl: typeof c.imageUrl === 'string' ? c.imageUrl : null,
    }
  })
}

const DETAIL_SELECT = {
  ...CAMPAIGN_SELECT,
  locations: true,
  excludedDevices: true,
  unsupportedTargeting: true,
  account: { select: { name: true, currencyCode: true } },
  adSets: {
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      status: true,
      optimizationGoal: true,
      billingEvent: true,
      bidStrategy: true,
      budgetMicros: true,
      budgetIsTotal: true,
      startDate: true,
      endDate: true,
      targeting: true,
      ads: {
        orderBy: { metaId: 'asc' },
        select: {
          id: true,
          name: true,
          kind: true,
          status: true,
          headlines: true,
          bodies: true,
          linkUrl: true,
          imageUrl: true,
          width: true,
          height: true,
          cards: true,
          video: true,
        },
      },
    },
  },
} satisfies Prisma.MetaAdsCampaignSelect

/** One imported campaign with its ad sets and ads, only if it's this advertiser's. */
export async function loadMetaCampaign(
  id: string,
  advertiserId: string,
): Promise<MetaCampaignDetail | null> {
  const c = await prisma.metaAdsCampaign.findFirst({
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
    unsupportedTargeting: c.unsupportedTargeting,
    adSets: c.adSets.map(s => ({
      ...s,
      budgetMicros: s.budgetMicros === null ? null : Number(s.budgetMicros),
      targeting: parseTargetingRows(s.targeting),
      ads: s.ads.map(a => ({ ...a, cards: toCards(a.cards), video: parseVideo(a.video) })),
    })),
  }
}
