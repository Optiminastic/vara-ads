import type { CampaignStatus, Prisma } from '@prisma/client'

import type { CsvTable } from '@/lib/csv'
import {
  type ListFilter,
  type ListOption,
  STATUS_FILTER,
  hasFilters,
  pickParam,
} from '@/lib/listFilters'
import { formatInr } from '@/lib/money'
import { prisma } from '@/lib/prisma'

const STATUSES = ['ACTIVE', 'PAUSED', 'DRAFT', 'ENDED'] as const
const SORTS = ['newest', 'oldest', 'name_asc', 'bid_desc'] as const

export const AD_GROUP_SORT: ListOption[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'name_asc', label: 'Name A–Z' },
  { value: 'bid_desc', label: 'Bid ↓' },
]

interface Filters {
  q: string
  status: CampaignStatus | undefined
  campaign: string | undefined
  sort: (typeof SORTS)[number]
  filtered: boolean
}

export function parseAdGroupFilters(p: Record<string, string | undefined>): Filters {
  return {
    q: (p['q'] ?? '').trim().slice(0, 100),
    status: pickParam(p['status'], STATUSES),
    campaign: p['campaign'] && p['campaign'] !== 'all' ? p['campaign'] : undefined,
    sort: pickParam(p['sort'], SORTS) ?? 'newest',
    filtered: hasFilters(p, ['q', 'status', 'campaign']),
  }
}

const ORDER: Record<Filters['sort'], Prisma.AdGroupOrderByWithRelationInput> = {
  newest: { createdAt: 'desc' },
  oldest: { createdAt: 'asc' },
  name_asc: { name: 'asc' },
  bid_desc: { bidMicros: 'desc' },
}

const ROW_INCLUDE = {
  campaign: { select: { id: true, name: true } },
  targeting: { select: { geos: true } },
} satisfies Prisma.AdGroupInclude
export type AdGroupListRow = Prisma.AdGroupGetPayload<{ include: typeof ROW_INCLUDE }>

async function loadRows(advertiserId: string, f: Filters): Promise<AdGroupListRow[]> {
  return prisma.adGroup.findMany({
    where: {
      campaign: { advertiserId, ...(f.campaign ? { id: f.campaign } : {}) },
      ...(f.status ? { status: f.status } : {}),
      ...(f.q ? { name: { contains: f.q, mode: 'insensitive' as const } } : {}),
    },
    orderBy: ORDER[f.sort],
    include: ROW_INCLUDE,
  })
}

interface AdGroupsList {
  rows: AdGroupListRow[]
  total: number
  campaignFilter: ListFilter
}

/** The ad groups list for the toolbar's search, filters and sort (audit #45). */
export async function loadAdGroupsList(advertiserId: string, f: Filters): Promise<AdGroupsList> {
  const [rows, total, campaigns] = await Promise.all([
    loadRows(advertiserId, f),
    prisma.adGroup.count({ where: { campaign: { advertiserId } } }),
    prisma.campaign.findMany({
      where: { advertiserId },
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
  ])
  const options = [
    { value: 'all', label: 'All campaigns' },
    ...campaigns.map(c => ({ value: c.id, label: c.name })),
  ]
  return { rows, total, campaignFilter: { param: 'campaign', label: 'Campaign', options } }
}

export const AD_GROUP_FILTERS = (campaign: ListFilter): ListFilter[] => [STATUS_FILTER, campaign]

export function adGroupsCsv(rows: AdGroupListRow[]): CsvTable {
  return {
    filename: 'ad-groups',
    headers: ['Name', 'Campaign', 'Status', 'Geos', 'Bid', 'Pricing', 'Daily cap', 'Created'],
    rows: rows.map(g => [
      g.name,
      g.campaign.name,
      g.status,
      g.targeting?.geos.length ? g.targeting.geos.join(' ') : 'All',
      formatInr(Number(g.bidMicros)),
      g.pricingModel,
      g.dailyCapMicros ? formatInr(Number(g.dailyCapMicros)) : '',
      g.createdAt.toISOString().split('T')[0] ?? '',
    ]),
  }
}
