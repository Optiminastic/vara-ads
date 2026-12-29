import type { Prisma } from '@prisma/client'

import {
  type MetaReportAccount,
  type MetaReportAd,
  type MetaReportAdSet,
  type MetaStats,
  NO_STATS,
} from '@/components/meta-ads/reportTypes'
import { parseVideo } from '@/lib/importedSettings'
import { CAMPAIGN_SELECT, toRow } from '@/lib/metaAdsData'
import { type MetaRange, type MetaRangeChoice, resolveMetaRange } from '@/lib/metaDateRange'
import { prisma } from '@/lib/prisma'

// Never select the connection's accessTokenEnc here: this feeds a page.
const ACCOUNT_SELECT = {
  id: true,
  name: true,
  accountId: true,
  currencyCode: true,
  timeZone: true,
  lastSyncedAt: true,
  dailyStatsAt: true,
  campaigns: {
    select: {
      ...CAMPAIGN_SELECT,
      adSets: {
        orderBy: { name: 'asc' },
        select: {
          id: true,
          metaId: true,
          name: true,
          status: true,
          optimizationGoal: true,
          budgetMicros: true,
          budgetIsTotal: true,
          ads: {
            orderBy: { name: 'asc' },
            select: {
              id: true,
              metaId: true,
              name: true,
              kind: true,
              status: true,
              imageUrl: true,
              cards: true,
              video: true,
            },
          },
        },
      },
    },
  },
} satisfies Prisma.MetaAdsAccountSelect

type AccountRecord = Prisma.MetaAdsAccountGetPayload<{ select: typeof ACCOUNT_SELECT }>
type CampaignRecord = AccountRecord['campaigns'][number]
type AdSetRecord = CampaignRecord['adSets'][number]
type AdRecord = AdSetRecord['ads'][number]

interface Totals {
  campaigns: Map<string, MetaStats>
  adSets: Map<string, MetaStats>
  ads: Map<string, MetaStats>
}

function add(map: Map<string, MetaStats>, key: string, s: MetaStats): void {
  const t = map.get(key) ?? { ...NO_STATS }
  t.impressions += s.impressions
  t.clicks += s.clicks
  t.costMicros += s.costMicros
  t.conversions += s.conversions
  map.set(key, t)
}

const day = (d: string): Date => new Date(`${d}T00:00:00Z`)

/** Each ad's results over the range, added up to ad sets and campaigns too. */
async function totals(accountId: string, range: MetaRange): Promise<Totals> {
  const groups = await prisma.metaAdsDailyStat.groupBy({
    by: ['campaignMetaId', 'adSetMetaId', 'adMetaId'],
    where: { accountId, date: { gte: day(range.since), lte: day(range.until) } },
    _sum: { impressions: true, clicks: true, costMicros: true, conversions: true },
  })
  const t: Totals = { campaigns: new Map(), adSets: new Map(), ads: new Map() }
  for (const g of groups) {
    const s: MetaStats = {
      impressions: Number(g._sum.impressions ?? 0),
      clicks: Number(g._sum.clicks ?? 0),
      costMicros: Number(g._sum.costMicros ?? 0),
      conversions: g._sum.conversions ?? 0,
    }
    add(t.campaigns, g.campaignMetaId, s)
    add(t.adSets, g.adSetMetaId, s)
    add(t.ads, g.adMetaId, s)
  }
  return t
}

function firstCardImage(cards: Prisma.JsonValue): string | null {
  if (!Array.isArray(cards)) return null
  for (const c of cards) {
    const url = (c as { imageUrl?: unknown } | null)?.imageUrl
    if (typeof url === 'string') return url
  }
  return null
}

function thumb(a: AdRecord): string | null {
  return a.imageUrl ?? parseVideo(a.video)?.thumbUrl ?? firstCardImage(a.cards)
}

interface Ctx {
  campaign: CampaignRecord
  stats: (map: Map<string, MetaStats>, metaId: string) => MetaStats | null
  t: Totals
}

function adSetRow(s: AdSetRecord, { campaign, stats, t }: Ctx): MetaReportAdSet {
  return {
    id: s.id,
    name: s.name,
    status: s.status,
    optimizationGoal: s.optimizationGoal,
    budgetMicros: s.budgetMicros === null ? null : Number(s.budgetMicros),
    budgetIsTotal: s.budgetIsTotal,
    campaignId: campaign.id,
    campaignName: campaign.name,
    stats: stats(t.adSets, s.metaId),
  }
}

function adRow(a: AdRecord, set: AdSetRecord, { campaign, stats, t }: Ctx): MetaReportAd {
  return {
    id: a.id,
    name: a.name,
    kind: a.kind,
    status: a.status,
    thumbUrl: thumb(a),
    adSetName: set.name,
    campaignId: campaign.id,
    campaignName: campaign.name,
    stats: stats(t.ads, a.metaId),
  }
}

const busiest = <T extends { stats: MetaStats | null; name: string }>(a: T, b: T): number =>
  (b.stats?.impressions ?? 0) - (a.stats?.impressions ?? 0) || a.name.localeCompare(b.name)

async function toReport(a: AccountRecord, choice: MetaRangeChoice): Promise<MetaReportAccount> {
  const range = resolveMetaRange(choice, a.timeZone)
  const hasDaily = a.dailyStatsAt !== null
  const t = hasDaily ? await totals(a.id, range) : null
  const stats = (map: Map<string, MetaStats>, metaId: string): MetaStats | null =>
    t ? (map.get(metaId) ?? NO_STATS) : null
  const report: MetaReportAccount = {
    id: a.id,
    name: a.name,
    accountId: a.accountId,
    currencyCode: a.currencyCode,
    lastSyncedAt: a.lastSyncedAt?.toISOString() ?? null,
    range,
    hasDaily,
    campaigns: [],
    adSets: [],
    ads: [],
  }
  const empty: Totals = { campaigns: new Map(), adSets: new Map(), ads: new Map() }
  for (const campaign of a.campaigns) {
    const ctx: Ctx = { campaign, stats, t: t ?? empty }
    report.campaigns.push({ ...toRow(campaign), stats: stats(ctx.t.campaigns, campaign.metaId) })
    for (const set of campaign.adSets) {
      report.adSets.push(adSetRow(set, ctx))
      for (const ad of set.ads) report.ads.push(adRow(ad, set, ctx))
    }
  }
  report.campaigns.sort(busiest)
  report.adSets.sort(busiest)
  report.ads.sort(busiest)
  return report
}

/** Switched-on ad accounts with their campaigns, ad sets and ads, and results over the range. */
export async function loadMetaReport(
  advertiserId: string,
  choice: MetaRangeChoice,
): Promise<MetaReportAccount[]> {
  const accounts = await prisma.metaAdsAccount.findMany({
    where: { importEnabled: true, connection: { advertiserId } },
    orderBy: { name: 'asc' },
    select: ACCOUNT_SELECT,
  })
  return Promise.all(accounts.map(a => toReport(a, choice)))
}
