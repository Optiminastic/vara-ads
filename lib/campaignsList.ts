import type { Campaign, CampaignStatus, Prisma, Vertical } from '@prisma/client'

import type { CampaignRow } from '@/components/campaigns/components/CampaignsTable'
import { VERTICAL_OPTIONS, isVertical } from '@/lib/campaignOptions'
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
const SORTS = ['newest', 'oldest', 'budget_desc', 'budget_asc', 'name_asc'] as const

export const CAMPAIGN_SORT: ListOption[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'budget_desc', label: 'Budget ↓' },
  { value: 'budget_asc', label: 'Budget ↑' },
  { value: 'name_asc', label: 'Name A–Z' },
]

export const CAMPAIGN_FILTERS: ListFilter[] = [
  STATUS_FILTER,
  {
    param: 'vertical',
    label: 'Vertical',
    options: [{ value: 'all', label: 'All verticals' }, ...VERTICAL_OPTIONS],
  },
]

interface Filters {
  q: string
  status: CampaignStatus | undefined
  vertical: Vertical | undefined
  sort: (typeof SORTS)[number]
  filtered: boolean
}

export function parseCampaignFilters(p: Record<string, string | undefined>): Filters {
  const vertical = p['vertical'] ?? ''
  return {
    q: (p['q'] ?? '').trim().slice(0, 100),
    status: pickParam(p['status'], STATUSES),
    vertical: isVertical(vertical) ? vertical : undefined,
    sort: pickParam(p['sort'], SORTS) ?? 'newest',
    filtered: hasFilters(p, ['q', 'status', 'vertical']),
  }
}

const ORDER: Record<Filters['sort'], Prisma.CampaignOrderByWithRelationInput> = {
  newest: { createdAt: 'desc' },
  oldest: { createdAt: 'asc' },
  budget_desc: { budgetMicros: 'desc' },
  budget_asc: { budgetMicros: 'asc' },
  name_asc: { name: 'asc' },
}

type ListedCampaign = Campaign & { _count: { creatives: number } }
type MetricSums = { impressions: number | null; clicks: number | null; spendMicros: bigint | null }

async function loadMetrics(ids: string[]): Promise<Map<string, MetricSums>> {
  if (ids.length === 0) return new Map()
  const since = new Date()
  since.setDate(since.getDate() - 30)
  const metrics = await prisma.metricDaily.groupBy({
    by: ['campaignId'],
    where: { campaignId: { in: ids }, date: { gte: since } },
    _sum: { impressions: true, clicks: true, spendMicros: true },
  })
  return new Map(metrics.map(m => [m.campaignId, m._sum]))
}

function toRow(c: ListedCampaign, m: MetricSums | undefined): CampaignRow {
  return {
    id: c.id,
    name: c.name,
    status: c.status,
    vertical: c.vertical,
    budgetMicros: Number(c.budgetMicros),
    bidMicros: Number(c.bidMicros),
    pricingModel: c.pricingModel,
    creativesCount: c._count.creatives,
    impressions: m?.impressions ?? 0,
    clicks: m?.clicks ?? 0,
    spendMicros: Number(m?.spendMicros ?? 0),
  }
}

const isoDate = (d: Date): string => d.toISOString().split('T')[0] ?? ''

function csvOf(list: ListedCampaign[]): CsvTable {
  return {
    filename: 'campaigns',
    headers: [
      'Name',
      'Status',
      'Vertical',
      'Budget',
      'Bid',
      'Daily Cap',
      'Pricing Model',
      'Bid Strategy',
      'Pacing',
      'Start Date',
      'End Date',
      'Creatives',
      'Created',
    ],
    rows: list.map(c => [
      c.name,
      c.status,
      c.vertical,
      formatInr(Number(c.budgetMicros)),
      formatInr(Number(c.bidMicros)),
      c.dailyCapMicros ? formatInr(Number(c.dailyCapMicros)) : '',
      c.pricingModel,
      c.bidStrategy,
      c.pacing,
      isoDate(c.startDate),
      c.endDate ? isoDate(c.endDate) : '',
      String(c._count.creatives),
      isoDate(c.createdAt),
    ]),
  }
}

interface CampaignsList {
  rows: CampaignRow[]
  total: number
  csv: CsvTable
}

/** The campaigns list with last-30-day metrics, for the shared toolbar (audit #45). */
export async function loadCampaignsList(advertiserId: string, f: Filters): Promise<CampaignsList> {
  const [list, total] = await Promise.all([
    prisma.campaign.findMany({
      where: {
        advertiserId,
        ...(f.q ? { name: { contains: f.q, mode: 'insensitive' as const } } : {}),
        ...(f.status ? { status: f.status } : {}),
        ...(f.vertical ? { vertical: f.vertical } : {}),
      },
      orderBy: ORDER[f.sort],
      include: { _count: { select: { creatives: true } } },
    }),
    prisma.campaign.count({ where: { advertiserId } }),
  ])
  const metrics = await loadMetrics(list.map(c => c.id))
  return { rows: list.map(c => toRow(c, metrics.get(c.id))), total, csv: csvOf(list) }
}
