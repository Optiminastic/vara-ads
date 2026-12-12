import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import type { Campaign, CampaignStatus, Prisma, Vertical } from '@prisma/client'

import { CampaignsTable } from '@/components/campaigns/components/CampaignsTable'
import type { CampaignRow } from '@/components/campaigns/components/CampaignsTable'
import { CampaignsToolbar } from '@/components/campaigns/components/CampaignsToolbar'
import type { CampaignCsvRow } from '@/components/campaigns/components/CampaignsToolbar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BoxPlusIcon } from '@/icons'
import { requireAdvertiser } from '@/lib/advertiser'
import { isVertical } from '@/lib/campaignOptions'
import { formatInr } from '@/lib/money'
import { prisma } from '@/lib/prisma'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Campaigns' }

const VALID_STATUSES = new Set(['DRAFT', 'ACTIVE', 'PAUSED', 'ENDED'])

function buildOrderBy(sort: string): Prisma.CampaignOrderByWithRelationInput {
  switch (sort) {
    case 'oldest':
      return { createdAt: 'asc' }
    case 'budget_desc':
      return { budgetMicros: 'desc' }
    case 'budget_asc':
      return { budgetMicros: 'asc' }
    case 'name_asc':
      return { name: 'asc' }
    default:
      return { createdAt: 'desc' }
  }
}

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>
}

interface Filters {
  q: string
  status: CampaignStatus | undefined
  vertical: Vertical | undefined
  sort: string
}

function parseFilters(params: Record<string, string | undefined>): Filters {
  const status = params['status'] ?? ''
  const vertical = params['vertical'] ?? ''
  return {
    q: params['q'] ?? '',
    status: VALID_STATUSES.has(status) ? (status as CampaignStatus) : undefined,
    vertical: isVertical(vertical) ? vertical : undefined,
    sort: params['sort'] ?? 'newest',
  }
}

function buildWhere(advertiserId: string, f: Filters): Prisma.CampaignWhereInput {
  return {
    advertiserId,
    ...(f.q ? { name: { contains: f.q, mode: 'insensitive' } } : {}),
    ...(f.status ? { status: f.status } : {}),
    ...(f.vertical ? { vertical: f.vertical } : {}),
  }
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

function isoDate(d: Date): string {
  return d.toISOString().split('T')[0] ?? ''
}

function toCsvRow(c: ListedCampaign): CampaignCsvRow {
  return {
    name: c.name,
    status: c.status,
    vertical: c.vertical,
    budget: formatInr(Number(c.budgetMicros)),
    bid: formatInr(Number(c.bidMicros)),
    dailyCap: c.dailyCapMicros ? formatInr(Number(c.dailyCapMicros)) : '',
    pricingModel: c.pricingModel,
    bidStrategy: c.bidStrategy,
    pacing: c.pacing,
    startDate: isoDate(c.startDate),
    endDate: c.endDate ? isoDate(c.endDate) : '',
    creatives: String(c._count.creatives),
    created: isoDate(c.createdAt),
  }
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

interface HeaderProps {
  shown: number
  totalCount: number
  csvData: CampaignCsvRow[]
}

function CampaignsHeader({ shown, totalCount, csvData }: HeaderProps): React.JSX.Element {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-[rgba(55,50,47,0.12)] pb-3 shadow-[0_1px_0_rgba(255,255,255,0.6)]">
      <div className="shrink-0">
        <h1 className="text-[22px] leading-none font-medium tracking-tight text-[#37322F]">
          <span className="font-instrument-serif text-[26px] font-normal italic">Campaigns</span>
        </h1>
        <p className="text-muted-foreground mt-1.5 text-[11px]">
          {shown === totalCount ? `${totalCount} total` : `${shown} of ${totalCount}`}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2">
        <CampaignsToolbar totalCount={totalCount} filteredCount={shown} csvData={csvData} />
        <Button
          asChild
          size="sm"
          className="h-8 gap-1.5 rounded-full bg-[#37322F] px-4 text-xs text-[#FAFAF8] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(55,50,47,0.18)] hover:bg-[#2A2520]"
        >
          <Link href="/dashboard/campaigns/new">
            <BoxPlusIcon className="size-3" />
            New Campaign
          </Link>
        </Button>
      </div>
    </div>
  )
}

interface EmptyProps {
  totalCount: number
}

function CampaignsEmpty({ totalCount }: EmptyProps): React.JSX.Element {
  return (
    <div className="text-muted-foreground px-3 py-12 text-center text-xs">
      {totalCount === 0 ? (
        <>
          No campaigns yet.{' '}
          <Link
            href="/dashboard/campaigns/new"
            className="text-foreground font-medium underline underline-offset-2"
          >
            Create one
          </Link>
          .
        </>
      ) : (
        'No campaigns match your filters.'
      )}
    </div>
  )
}

interface CardProps {
  rows: CampaignRow[]
  totalCount: number
}

function CampaignsCard({ rows, totalCount }: CardProps): React.JSX.Element {
  return (
    <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <CardHeader className="flex flex-row items-center justify-between border-b border-[rgba(55,50,47,0.12)] px-3 py-2">
        <CardTitle className="text-muted-foreground text-[11px] font-medium tracking-widest uppercase">
          All Campaigns
        </CardTitle>
        <span className="text-muted-foreground text-[10px] tabular-nums">Last 30 days</span>
      </CardHeader>
      <CardContent className="p-0">
        {rows.length === 0 ? (
          <CampaignsEmpty totalCount={totalCount} />
        ) : (
          <CampaignsTable rows={rows} />
        )}
      </CardContent>
    </Card>
  )
}

export default async function CampaignsListPage({
  searchParams,
}: PageProps): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const advertiser = await requireAdvertiser(session.user.id)
  const filters = parseFilters(await searchParams)

  const [campaigns, totalCount] = await Promise.all([
    prisma.campaign.findMany({
      where: buildWhere(advertiser.id, filters),
      orderBy: buildOrderBy(filters.sort),
      include: { _count: { select: { creatives: true } } },
    }),
    prisma.campaign.count({ where: { advertiserId: advertiser.id } }),
  ])
  const metrics = await loadMetrics(campaigns.map(c => c.id))
  const rows = campaigns.map(c => toRow(c, metrics.get(c.id)))

  return (
    <div className="flex flex-col gap-3 p-3">
      <CampaignsHeader
        shown={campaigns.length}
        totalCount={totalCount}
        csvData={campaigns.map(toCsvRow)}
      />
      <CampaignsCard rows={rows} totalCount={totalCount} />
    </div>
  )
}
