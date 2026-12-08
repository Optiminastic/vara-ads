import { Activity, DollarSign, Eye, TrendingUp } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import { formatCompact, formatInr } from '@/lib/money'

interface StatCard {
  label: string
  value: string
  icon: LucideIcon
  tint: string
}

/** 30-day earnings totals, as summed by Prisma. */
export interface EarningsTotals {
  netMicros: bigint | null
  impressions: number | null
  clicks: number | null
}

interface DashboardStatsProps {
  totals: EarningsTotals
}

interface StatTileProps {
  stat: StatCard
}

function buildStats(totals: EarningsTotals): StatCard[] {
  const earnings30d = Number(totals.netMicros ?? 0)
  const impressions30d = totals.impressions ?? 0
  const clicks30d = totals.clicks ?? 0
  const hasImpressions = impressions30d > 0
  const ctr = hasImpressions ? (clicks30d / impressions30d) * 100 : 0
  const avgEcpmMicros = hasImpressions ? earnings30d * (1000 / impressions30d) : 0
  return [
    {
      label: 'Net earnings (30d)',
      value: earnings30d > 0 ? formatInr(earnings30d) : '—',
      icon: DollarSign,
      tint: 'bg-[#FFF3E8] text-[#C2410C]',
    },
    {
      label: 'Impressions',
      value: hasImpressions ? formatCompact(impressions30d) : '—',
      icon: Eye,
      tint: 'bg-[#EAF1FF] text-[#1E40AF]',
    },
    {
      label: 'CTR',
      value: hasImpressions ? `${ctr.toFixed(2)}%` : '—',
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

function StatTile({ stat: s }: StatTileProps): React.JSX.Element {
  return (
    <Card className="border-[rgba(55,50,47,0.12)] py-3 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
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
          <span>analytics coming soon</span>
        </div>
      </CardContent>
    </Card>
  )
}

/** The four 30-day stat tiles on the SSP dashboard. */
export function DashboardStats({ totals }: DashboardStatsProps): React.JSX.Element {
  return (
    <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      {buildStats(totals).map(s => (
        <StatTile key={s.label} stat={s} />
      ))}
    </div>
  )
}
