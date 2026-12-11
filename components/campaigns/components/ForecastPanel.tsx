'use client'

import { useMemo } from 'react'

import { Card, CardContent } from '@/components/ui/card'
import type { WizardState } from '@/hooks/useCampaignWizard'
import { GaugeIcon } from '@/icons'
import {
  type Forecast,
  type ForecastLimit,
  MARKET_PRICE_INR,
  type Range,
  forecast,
} from '@/lib/campaignForecast'
import { geoCount } from '@/lib/campaignWizard'
import { formatInr, inrToMicros } from '@/lib/money'

interface Props {
  state: WizardState
}

function fmtNum(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toLocaleString('en-IN')
}

function fmtRange(r: Range, fmt: (n: number) => string): string {
  const low = fmt(r.low)
  const high = fmt(r.high)
  return low === high ? low : `${low}–${high}`
}

function inr(n: number): string {
  return formatInr(inrToMicros(n), { compact: n >= 100_000 })
}

interface StatProps {
  label: string
  value: string
  hint?: string
  tint: string
  valueClass: string
}

function Stat({ label, value, hint, tint, valueClass }: StatProps): React.JSX.Element {
  return (
    <div className={`rounded-md border border-[rgba(55,50,47,0.06)] px-2 py-1.5 ${tint}`}>
      <div className="text-[8px] leading-none tracking-widest uppercase opacity-70">{label}</div>
      <div className={`mt-0.5 text-[13px] leading-tight font-semibold tabular-nums ${valueClass}`}>
        {value}
      </div>
      {hint && <div className="mt-0.5 text-[9px] leading-none opacity-60">{hint}</div>}
    </div>
  )
}

function limitNote(limit: ForecastLimit, state: WizardState): string {
  if (limit === 'budget') return "Your budget is the limit: a higher bid won't add results."
  if (limit === 'targeting')
    return 'Your targeting is the limit: add countries or devices to reach more.'
  const market = inr(MARKET_PRICE_INR[state.pricingModel])
  return `Your bid is below the typical ${market} market price, so you'll win fewer auctions.`
}

interface ForecastStatsProps {
  f: Forecast
  state: WizardState
}

function ForecastNotes({ f, state }: ForecastStatsProps): React.JSX.Element {
  return (
    <>
      <p className="text-muted-foreground text-[9px] leading-tight">
        Up to {inr(f.weeklySpendInr)} can be spent this week. {limitNote(f.limitedBy, state)}
      </p>
      <p className="text-muted-foreground/60 text-[9px] leading-tight italic">
        Based on typical display-ad rates for your industry, not on delivery data yet.
      </p>
    </>
  )
}

function ForecastStats({ f, state }: ForecastStatsProps): React.JSX.Element {
  return (
    <>
      <div className="grid grid-cols-2 gap-1.5">
        <Stat
          label="Impressions"
          value={fmtRange(f.impressions, fmtNum)}
          hint="Per week"
          tint="bg-[#EAF1FF] text-[#1E40AF]"
          valueClass="text-[#1E3A8A]"
        />
        <Stat
          label="Reach"
          value={fmtRange(f.reach, fmtNum)}
          hint="Unique users"
          tint="bg-[#E3F2EF] text-[#0F766E]"
          valueClass="text-[#115E59]"
        />
        <Stat
          label="Clicks"
          value={fmtRange(f.clicks, fmtNum)}
          hint="Per week"
          tint="bg-[#FFF3E8] text-[#C2410C]"
          valueClass="text-[#9A3412]"
        />
        <Stat
          label="Cost per click"
          value={fmtRange(f.costPerClickInr, inr)}
          hint={`Spend ${fmtRange(f.spendInr, inr)} / week`}
          tint="bg-[#E8F5E9] text-[#15803D]"
          valueClass="text-[#166534]"
        />
      </div>
      <ForecastNotes f={f} state={state} />
    </>
  )
}

function ForecastHeader(): React.JSX.Element {
  return (
    <div className="flex items-center justify-between border-b border-[rgba(55,50,47,0.1)] px-3 py-1.5">
      <div className="flex items-center gap-1.5">
        <GaugeIcon className="text-muted-foreground size-3" />
        <h3 className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">
          Weekly forecast
        </h3>
      </div>
      <span className="rounded-full border border-amber-200 bg-amber-50 px-1.5 py-px text-[8px] leading-none font-semibold tracking-widest text-amber-700 uppercase">
        Rough estimate
      </span>
    </div>
  )
}

export function ForecastPanel({ state }: Props): React.JSX.Element {
  const f = useMemo(
    () =>
      forecast({
        budgetInr: Number(state.budgetInr) || 0,
        dailyCapInr: Number(state.dailyCapInr) || 0,
        bidInr: Number(state.bidInr) || 0,
        pricingModel: state.pricingModel,
        vertical: state.vertical,
        startDate: state.startDate,
        endDate: state.endDate,
        geosCount: geoCount(state.geos),
        deviceCount: state.deviceTypes.length,
        freqCap: Number(state.freqCap) || 0,
      }),
    [state],
  )
  const empty = f.impressions.high === 0

  return (
    <Card className="gap-0 overflow-hidden border-[rgba(55,50,47,0.12)] bg-[#FFFFFF] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <ForecastHeader />
      <CardContent className="space-y-2 p-2">
        {empty ? (
          <div className="text-muted-foreground/70 rounded-md border border-dashed border-[rgba(55,50,47,0.2)] py-4 text-center text-[10px]">
            Set a budget and bid to see estimates.
          </div>
        ) : (
          <ForecastStats f={f} state={state} />
        )}
      </CardContent>
    </Card>
  )
}
