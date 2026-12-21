import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { DateRangeSelector } from '@/components/DateRangeSelector'
import { RecentCampaigns } from '@/components/dashboard/RecentCampaigns'
import { WalletEmptyNotice } from '@/components/dashboard/WalletEmptyNotice'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { BoxPlusIcon, ClicksIcon, EyeScannerIcon, GaugeIcon, SpendIcon } from '@/icons'
import { requireAdvertiser } from '@/lib/advertiser'
import { parseRange, rangeSinceDate } from '@/lib/dateRange'
import { formatCompact, formatInr } from '@/lib/money'
import { prisma } from '@/lib/prisma'
import { getCachedSession } from '@/lib/session'
import { getOrCreateWallet } from '@/lib/wallet'

export const metadata: Metadata = { title: { absolute: 'Overview · Varaads DSP' } }

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>
}

type RecentCampaignList = React.ComponentProps<typeof RecentCampaigns>['campaigns']

interface StatItem {
  label: string
  value: string
  icon: React.ElementType
}

interface DashboardData {
  stats: StatItem[]
  recent: RecentCampaignList
  balanceMicros: number
}

async function loadDashboardData(
  advertiserId: string,
  userId: string,
  since: Date,
): Promise<DashboardData> {
  const [agg, activeCount, recent, wallet] = await Promise.all([
    prisma.metricDaily.aggregate({
      where: { campaign: { advertiserId }, date: { gte: since } },
      _sum: { spendMicros: true, impressions: true, clicks: true, conversions: true },
    }),
    prisma.campaign.count({ where: { advertiserId, status: 'ACTIVE' } }),
    prisma.campaign.findMany({
      where: { advertiserId },
      orderBy: { updatedAt: 'desc' },
      take: 5,
      select: { id: true, name: true, vertical: true, budgetMicros: true, status: true },
    }),
    getOrCreateWallet(userId),
  ])

  const sums = agg._sum
  const impressions = sums.impressions ?? 0
  const clicks = sums.clicks ?? 0
  const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0

  const stats = [
    {
      label: 'Spend',
      value: formatInr(Number(sums.spendMicros ?? 0), { compact: true }),
      icon: SpendIcon,
    },
    { label: 'Impressions', value: formatCompact(impressions), icon: EyeScannerIcon },
    { label: 'CTR', value: `${ctr.toFixed(2)}%`, icon: ClicksIcon },
    { label: 'Active', value: String(activeCount), icon: GaugeIcon },
  ]
  return { stats, recent, balanceMicros: Number(wallet.balanceMicros) }
}

interface DashboardHeaderProps {
  firstName: string
  rangeDays: number
}

function DashboardHeader({ firstName, rangeDays }: DashboardHeaderProps): React.JSX.Element {
  return (
    <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[rgba(55,50,47,0.12)] pb-3 shadow-[0_1px_0_rgba(255,255,255,0.6)]">
      <div>
        <h1 className="text-[22px] leading-none font-medium tracking-tight text-[#37322F]">
          Good day,{' '}
          <span className="font-instrument-serif text-[26px] font-normal italic">{firstName}</span>
        </h1>
        <p className="text-muted-foreground mt-1.5 text-[11px]">
          Campaign results for the last {rangeDays} days.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <DateRangeSelector className="max-md:!h-11" />
        <Button
          asChild
          size="sm"
          className="h-8 gap-1.5 rounded-full bg-[#37322F] px-4 text-xs text-[#FAFAF8] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_10px_rgba(55,50,47,0.18)] hover:bg-[#2A2520] max-md:h-11"
        >
          <Link href="/dashboard/campaigns/new">
            <BoxPlusIcon className="size-3" />
            Create campaign
          </Link>
        </Button>
      </div>
    </div>
  )
}

interface StatCardProps {
  stat: StatItem
}

function StatCard({ stat: s }: StatCardProps): React.JSX.Element {
  return (
    <Card className="border-[rgba(55,50,47,0.12)] py-3 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <CardContent className="px-3">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">
            {s.label}
          </span>
          <s.icon className="text-muted-foreground size-3.5" />
        </div>
        <div className="text-[22px] leading-none font-medium tracking-tight text-[#37322F] tabular-nums">
          {s.value}
        </div>
      </CardContent>
    </Card>
  )
}

export default async function DashboardPage({
  searchParams,
}: PageProps): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const advertiser = await requireAdvertiser(session.user.id)

  const params = await searchParams
  const rangeDays = parseRange(params['range'])
  const since = rangeSinceDate(rangeDays)
  const { stats, recent, balanceMicros } = await loadDashboardData(
    advertiser.id,
    session.user.id,
    since,
  )

  return (
    <div className="flex flex-col gap-3 p-3">
      <DashboardHeader
        firstName={session.user.name?.split(' ')[0] || 'there'}
        rangeDays={rangeDays}
      />

      <WalletEmptyNotice balanceMicros={balanceMicros} />

      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {stats.map(s => (
          <StatCard key={s.label} stat={s} />
        ))}
      </div>

      <RecentCampaigns campaigns={recent} />
    </div>
  )
}
