'use client'

import { useMemo } from 'react'

import { Card, CardContent } from '@/components/ui/card'
import type { WizardState } from '@/hooks/useCampaignWizard'
import { GaugeIcon } from '@/icons'
import { forecast } from '@/lib/campaignSmart'
import { geoCount } from '@/lib/campaignWizard'

interface Props {
  state: WizardState
}

function fmtNum(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toLocaleString()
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

const CONFIDENCE_LABEL: Record<'low' | 'medium' | 'high', { label: string; tone: string }> = {
  low: { label: 'Low confidence', tone: 'text-amber-700 bg-amber-50 border-amber-200' },
  medium: {
    label: 'Medium confidence',
    tone: 'text-[#37322F] bg-[#F0ECE6] border-[rgba(55,50,47,0.18)]',
  },
  high: { label: 'High confidence', tone: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
}

type Forecast = ReturnType<typeof forecast>

interface ForecastStatsProps {
  f: Forecast
}

function ForecastStats({ f }: ForecastStatsProps): React.JSX.Element {
  return (
    <>
      <div className="grid grid-cols-2 gap-1.5">
        <Stat
          label="Impressions"
          value={fmtNum(f.impressions)}
          hint="Per week"
          tint="bg-[#EAF1FF] text-[#1E40AF]"
          valueClass="text-[#1E3A8A]"
        />
        <Stat
          label="Reach"
          value={fmtNum(f.reach)}
          hint="Unique users"
          tint="bg-[#E3F2EF] text-[#0F766E]"
          valueClass="text-[#115E59]"
        />
        <Stat
          label="Clicks"
          value={fmtNum(f.clicks)}
          hint={`${f.ctrPct.toFixed(2)}% CTR`}
          tint="bg-[#FFF3E8] text-[#C2410C]"
          valueClass="text-[#9A3412]"
        />
        <Stat
          label="Conversions"
          value={fmtNum(f.conversions)}
          hint={f.cpa > 0 ? `~$${f.cpa.toFixed(2)} CPA` : ''}
          tint="bg-[#E8F5E9] text-[#15803D]"
          valueClass="text-[#166534]"
        />
      </div>
      <p className="text-muted-foreground/60 text-[9px] leading-tight italic">
        Vara averages. Actual results depend on your creative.
      </p>
    </>
  )
}

interface ForecastHeaderProps {
  conf: { label: string; tone: string }
}

function ForecastHeader({ conf }: ForecastHeaderProps): React.JSX.Element {
  return (
    <div className="flex items-center justify-between border-b border-[rgba(55,50,47,0.1)] px-3 py-1.5">
      <div className="flex items-center gap-1.5">
        <GaugeIcon className="text-muted-foreground size-3" />
        <h3 className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">
          Weekly forecast
        </h3>
      </div>
      <span
        className={`rounded-full border px-1.5 py-px text-[8px] leading-none font-semibold tracking-widest uppercase ${conf.tone}`}
      >
        {conf.label}
      </span>
    </div>
  )
}

export function ForecastPanel({ state }: Props): React.JSX.Element {
  const f = useMemo(
    () =>
      forecast({
        budgetInr: Number(state.budgetInr) || 0,
        bidInr: Number(state.bidInr) || 0,
        pricingModel: state.pricingModel,
        geosCount: geoCount(state.geos),
        deviceCount: state.deviceTypes.length,
        freqCap: Number(state.freqCap) || 0,
      }),
    [state],
  )
  const conf = CONFIDENCE_LABEL[f.confidence]
  const empty = f.impressions === 0

  return (
    <Card className="gap-0 overflow-hidden border-[rgba(55,50,47,0.12)] bg-[#FFFFFF] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <ForecastHeader conf={conf} />
      <CardContent className="space-y-2 p-2">
        {empty ? (
          <div className="text-muted-foreground/70 rounded-md border border-dashed border-[rgba(55,50,47,0.2)] py-4 text-center text-[10px]">
            Set a budget and bid to see estimates.
          </div>
        ) : (
          <ForecastStats f={f} />
        )}
      </CardContent>
    </Card>
  )
}
