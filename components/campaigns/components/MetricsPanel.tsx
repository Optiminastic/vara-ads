'use client'

import { useEffect, useMemo, useState } from 'react'

import { Card, CardContent } from '@/components/ui/card'
import { formatCompact, formatInr } from '@/lib/money'
import { type CampaignMetricRow, listMetrics } from '@/services/metrics'

import { ReportCharts } from './ReportCharts'
import type { DailyPoint } from './ReportCharts'

interface Props {
  campaignId: string
  days?: number
}

function isoDate(d: unknown): string {
  if (typeof d === 'string') return d.slice(0, 10)
  if (d instanceof Date) return d.toISOString().slice(0, 10)
  return new Date(String(d)).toISOString().slice(0, 10)
}

function realSeries(metrics: CampaignMetricRow[]): DailyPoint[] {
  return metrics.map(m => ({
    date: isoDate(m.date),
    impressions: m.impressions,
    clicks: m.clicks,
    conversions: m.conversions,
    spendMicros: Number(m.spendMicros),
  }))
}

interface Totals {
  impressions: number
  clicks: number
  conversions: number
  spend: number
}

interface Kpi {
  label: string
  value: string
  tint: string
}

function sumSeries(series: DailyPoint[]): Totals {
  return series.reduce(
    (acc, m) => ({
      impressions: acc.impressions + m.impressions,
      clicks: acc.clicks + m.clicks,
      conversions: acc.conversions + m.conversions,
      spend: acc.spend + m.spendMicros,
    }),
    { impressions: 0, clicks: 0, conversions: 0, spend: 0 },
  )
}

function buildKpis(sum: Totals): Kpi[] {
  const ctr = sum.impressions > 0 ? (sum.clicks / sum.impressions) * 100 : 0
  const convRate = sum.clicks > 0 ? (sum.conversions / sum.clicks) * 100 : 0

  return [
    { label: 'Spend', value: formatInr(sum.spend, { compact: true }), tint: 'text-[#C2410C]' },
    { label: 'Impressions', value: formatCompact(sum.impressions), tint: 'text-[#1E40AF]' },
    { label: 'Clicks', value: formatCompact(sum.clicks), tint: 'text-[#0F766E]' },
    { label: 'CTR', value: `${ctr.toFixed(2)}%`, tint: 'text-[#37322F]' },
    { label: 'Conversions', value: formatCompact(sum.conversions), tint: 'text-[#15803D]' },
    { label: 'Conv. rate', value: `${convRate.toFixed(2)}%`, tint: 'text-[#A16207]' },
  ]
}

function useMetrics(
  campaignId: string,
  days: number,
): { metrics: CampaignMetricRow[] | null; error: string } {
  const [metrics, setMetrics] = useState<CampaignMetricRow[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    setMetrics(null)
    setError('')
    listMetrics(campaignId, days)
      .then(d => setMetrics(d.metrics))
      .catch(e => setError(e instanceof Error ? e.message : 'Failed to load'))
  }, [campaignId, days])

  return { metrics, error }
}

interface KpiGridProps {
  kpis: Kpi[]
  days: number
}

function KpiGrid({ kpis, days }: KpiGridProps): React.JSX.Element {
  return (
    <div className="grid grid-cols-2 gap-2 lg:grid-cols-6">
      {kpis.map(k => (
        <Card
          key={k.label}
          className="border-[rgba(55,50,47,0.12)] py-3 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]"
        >
          <CardContent className="px-3">
            <div className="text-muted-foreground mb-1.5 text-[10px] font-medium tracking-widest uppercase">
              {k.label}
            </div>
            <div
              className={`text-base leading-none font-medium tracking-tight tabular-nums ${k.tint}`}
            >
              {k.value}
            </div>
            <div className="text-muted-foreground mt-1.5 text-[10px]">last {days} days</div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export function MetricsPanel({ campaignId, days = 30 }: Props): React.JSX.Element {
  const { metrics, error } = useMetrics(campaignId, days)

  // Only real delivery data is shown; no invented numbers before launch.
  const series = useMemo(() => realSeries(metrics ?? []), [metrics])
  const hasDelivery = series.some(p => p.impressions > 0)

  if (error) {
    return (
      <Card>
        <CardContent className="p-4 text-xs text-red-600">{error}</CardContent>
      </Card>
    )
  }
  if (!metrics) {
    return (
      <Card>
        <CardContent className="text-muted-foreground p-4 text-xs">Loading metrics…</CardContent>
      </Card>
    )
  }

  const sum = sumSeries(series)

  return (
    <div className="flex flex-col gap-3">
      <KpiGrid kpis={buildKpis(sum)} days={days} />

      {hasDelivery ? (
        <ReportCharts series={series} totals={sum} />
      ) : (
        <div className="text-muted-foreground rounded-xl border border-dashed border-[rgba(55,50,47,0.18)] bg-white px-4 py-8 text-center text-[11px]">
          No delivery yet. Daily spend, impressions and clicks are charted here after the first
          impression is served.
        </div>
      )}
    </div>
  )
}
