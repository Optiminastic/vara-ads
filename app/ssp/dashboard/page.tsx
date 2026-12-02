import { headers } from 'next/headers'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { Activity, ArrowUpRight, Eye, Sparkles, TrendingUp } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { DashboardPayoutRow } from '@/components/ssp/DashboardPayoutRow'
import { DashboardPlacementRow } from '@/components/ssp/DashboardPlacementRow'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { SpendIcon } from '@/icons'
import { auth } from '@/lib/auth'
import { formatCompact, formatInr } from '@/lib/money'
import { prisma } from '@/lib/prisma'
import { getOrCreatePublisher } from '@/lib/publisher'
import { getOrCreatePublisherWallet } from '@/lib/publisherWallet'

interface StatCard {
  label: string
  value: string
  icon: LucideIcon | typeof SpendIcon
  tint: string
}

interface StatInputs {
  earningsMicros: number
  impressions: number
  clicks: number
}

function buildStats({ earningsMicros, impressions, clicks }: StatInputs): StatCard[] {
  const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0
  // eCPM: net earnings per 1,000 impressions, in micros.
  const avgEcpmMicros = impressions > 0 ? (earningsMicros * 1000) / impressions : 0
  return [
    {
      label: 'Net earnings (30d)',
      value: earningsMicros > 0 ? formatInr(earningsMicros) : '—',
      icon: SpendIcon,
      tint: 'bg-[#FFF3E8] text-[#C2410C]',
    },
    {
      label: 'Impressions',
      value: impressions > 0 ? formatCompact(impressions) : '—',
      icon: Eye,
      tint: 'bg-[#EAF1FF] text-[#1E40AF]',
    },
    {
      label: 'CTR',
      value: impressions > 0 ? `${ctr.toFixed(2)}%` : '—',
      icon: Activity,
      tint: 'bg-[#E8F5E9] text-[#15803D]',
    },
    {
      label: 'Avg eCPM',
      value: avgEcpmMicros > 0 ? formatInr(avgEcpmMicros) : '—',
      icon: TrendingUp,
      tint: 'bg-[#F0E8FF] text-[#6D28D9]',
    },
  ]
}

const CARD_SHADOW =
  'border-[rgba(55,50,47,0.12)] shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]'

export default async function SspDashboardPage(): Promise<React.JSX.Element> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect('/ssp/sign-in')

  const publisher = await getOrCreatePublisher(session.user.id, session.user.name)
  const wallet = await getOrCreatePublisherWallet(publisher.id)
  const since = new Date()
  since.setUTCDate(since.getUTCDate() - 30)

  const [placements, recentPayouts, earningsAgg] = await Promise.all([
    prisma.placement.findMany({
      where: { publisherId: publisher.id },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    prisma.payout.findMany({
      where: { publisherWalletId: wallet.id },
      orderBy: { initiatedAt: 'desc' },
      take: 4,
    }),
    prisma.publisherEarning.aggregate({
      where: { publisherWalletId: wallet.id, date: { gte: since } },
      _sum: { netMicros: true, impressions: true, clicks: true },
    }),
  ])

  const stats = buildStats({
    earningsMicros: Number(earningsAgg._sum.netMicros ?? 0),
    impressions: earningsAgg._sum.impressions ?? 0,
    clicks: earningsAgg._sum.clicks ?? 0,
  })

  return (
    <div className="flex flex-col gap-3 p-3">
      <div className="flex items-end justify-between border-b border-[rgba(55,50,47,0.12)] pb-3 shadow-[0_1px_0_rgba(255,255,255,0.6)]">
        <div>
          <h1 className="text-[22px] leading-none font-medium tracking-tight text-[#37322F]">
            Good day,{' '}
            <span className="font-instrument-serif text-[26px] font-normal italic">
              {session.user.name?.split(' ')[0] || 'there'}
            </span>
          </h1>
          <p className="text-muted-foreground mt-1.5 text-[11px]">
            Live publisher inventory performance.
          </p>
        </div>
        <Button
          asChild
          size="sm"
          className="h-8 gap-1.5 rounded-full bg-[#37322F] px-4 text-xs text-[#FAFAF8] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(55,50,47,0.18)] hover:bg-[#2A2520]"
        >
          <Link href="/ssp/dashboard/inventory">
            <Sparkles className="size-3" />
            Add placement
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {stats.map(s => (
          <Card key={s.label} className={`py-3 ${CARD_SHADOW}`}>
            <CardContent className="px-3">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">
                  {s.label}
                </span>
                <div className={`flex h-5 w-5 items-center justify-center rounded-md ${s.tint}`}>
                  <s.icon className="size-3" />
                </div>
              </div>
              <div className="text-[22px] leading-none font-medium tracking-tight text-[#37322F] tabular-nums">
                {s.value}
              </div>
              <div className="text-muted-foreground mt-2 flex items-center gap-1 text-[10px]">
                <TrendingUp className="size-3" />
                <span>last 30 days</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-2 lg:grid-cols-3">
        <Card className={`gap-0 py-0 lg:col-span-2 ${CARD_SHADOW}`}>
          <div className="flex items-center justify-between border-b border-[rgba(55,50,47,0.12)] px-3 py-2">
            <div>
              <h2 className="text-xs font-semibold text-[#37322F]">Top placements</h2>
              <p className="text-muted-foreground text-[10px]">Live inventory</p>
            </div>
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="h-6 gap-1 text-[10px] hover:bg-[#F0ECE6]"
            >
              <Link href="/ssp/dashboard/inventory">
                View all <ArrowUpRight className="size-2.5" />
              </Link>
            </Button>
          </div>
          <CardContent className="p-0">
            {placements.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <p className="text-muted-foreground text-[11px]">
                  No placements yet.{' '}
                  <Link
                    href="/ssp/dashboard/inventory"
                    className="text-[#37322F] underline hover:no-underline"
                  >
                    Create your first
                  </Link>
                  .
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[rgba(55,50,47,0.08)]">
                {placements.map(p => (
                  <DashboardPlacementRow key={p.id} placement={p} />
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className={`gap-0 py-0 ${CARD_SHADOW}`}>
          <div className="flex items-center justify-between border-b border-[rgba(55,50,47,0.12)] px-3 py-2">
            <div className="flex items-center gap-1.5">
              <span className="size-1.5 animate-pulse rounded-full bg-[#15803D]" />
              <h2 className="text-xs font-semibold text-[#37322F]">Recent payouts</h2>
            </div>
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="h-6 gap-1 text-[10px] hover:bg-[#F0ECE6]"
            >
              <Link href="/ssp/dashboard/payouts">
                Ledger <ArrowUpRight className="size-2.5" />
              </Link>
            </Button>
          </div>
          <CardContent className="p-0">
            {recentPayouts.length === 0 ? (
              <div className="text-muted-foreground px-4 py-8 text-center text-[11px]">
                No payouts yet.{' '}
                <Link
                  href="/ssp/dashboard/payouts"
                  className="text-[#37322F] underline hover:no-underline"
                >
                  View your earnings
                </Link>
                .
              </div>
            ) : (
              <ul className="divide-y divide-[rgba(55,50,47,0.08)]">
                {recentPayouts.map(p => (
                  <DashboardPayoutRow key={p.id} payout={p} />
                ))}
              </ul>
            )}
            <div className="border-t border-[rgba(55,50,47,0.12)] bg-[#FAF8F5] px-3 py-2">
              <span className="text-muted-foreground text-[10px]">INR · paid to bank / UPI</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
