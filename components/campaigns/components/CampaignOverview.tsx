import type { Campaign, Creative, Targeting } from '@prisma/client'

import {
  CalendarCheckIcon,
  CampaignsIcon,
  ClicksIcon,
  EyeScannerIcon,
  GaugeIcon,
  GoalsIcon,
  SpendIcon,
} from '@/icons'
import { formatCompact, formatInr } from '@/lib/money'

import { CampaignOverviewConfig } from './CampaignOverviewConfig'
import { type Kpi, KpiStrip, PacingCard, SectionCard, dateLabel } from './CampaignOverviewParts'
import { CampaignTabHeader } from './CampaignTabHeader'
import { DeviceRow, GeoRow } from './TargetingRows'

type CampaignWithRel = Campaign & { targeting: Targeting | null; creatives: Creative[] }

interface MetricsSum {
  spendMicros: number
  impressions: number
  clicks: number
  conversions: number
}

interface Props {
  campaign: CampaignWithRel
  metrics: MetricsSum
  rangeDays?: number
}

const DAY_MS = 24 * 60 * 60 * 1000

function buildKpis(metrics: MetricsSum): Kpi[] {
  const convRate = metrics.clicks > 0 ? (metrics.conversions / metrics.clicks) * 100 : 0
  return [
    {
      label: 'Spend',
      value: formatInr(metrics.spendMicros, { compact: true }),
      icon: SpendIcon,
      tint: 'bg-[#FFF3E8] text-[#C2410C]',
    },
    {
      label: 'Impressions',
      value: formatCompact(metrics.impressions),
      icon: EyeScannerIcon,
      tint: 'bg-[#EAF1FF] text-[#1E40AF]',
    },
    {
      label: 'Clicks',
      value: formatCompact(metrics.clicks),
      icon: ClicksIcon,
      tint: 'bg-[#E3F2EF] text-[#0F766E]',
    },
    {
      label: 'Conversions',
      value: formatCompact(metrics.conversions),
      icon: GoalsIcon,
      tint: 'bg-[#E8F5E9] text-[#15803D]',
    },
    {
      label: 'Conv. rate',
      value: `${convRate.toFixed(2)}%`,
      icon: GaugeIcon,
      tint: 'bg-[#FFF7E0] text-[#A16207]',
    },
  ]
}

interface PacingCardsProps {
  campaign: CampaignWithRel
  metrics: MetricsSum
}

function BudgetPacingCard({ campaign, metrics }: PacingCardsProps): React.JSX.Element {
  const spent = metrics.spendMicros
  const budget = Number(campaign.budgetMicros)
  const spentPct = Math.min(100, Math.round((spent / Math.max(1, budget)) * 100))
  const remaining = Math.max(0, budget - spent)
  const cpm = metrics.impressions > 0 ? (spent / metrics.impressions) * 1000 : 0

  return (
    <PacingCard
      icon={SpendIcon}
      label="Budget pacing"
      primary={`${formatInr(spent)} of ${formatInr(budget)}`}
      sub={`${formatInr(remaining)} remaining · ${spentPct}% spent`}
      pct={spentPct}
      warn={spentPct >= 90}
      rightLabel="CPM realized"
      rightValue={cpm > 0 ? formatInr(Math.round(cpm)) : '—'}
    />
  )
}

function SchedulePacingCard({ campaign, metrics }: PacingCardsProps): React.JSX.Element {
  const start = campaign.startDate
  const end = campaign.endDate
  const now = Date.now()
  const totalMs = end ? Math.max(1, end.getTime() - start.getTime()) : null
  const elapsedMs = Math.max(0, Math.min(totalMs ?? Infinity, now - start.getTime()))
  const timePct = totalMs ? Math.round((elapsedMs / totalMs) * 100) : null
  const daysElapsed = Math.floor(elapsedMs / DAY_MS)
  const daysTotal = totalMs ? Math.floor(totalMs / DAY_MS) : null
  const ctr = metrics.impressions > 0 ? (metrics.clicks / metrics.impressions) * 100 : 0

  return (
    <PacingCard
      icon={CalendarCheckIcon}
      label="Schedule pacing"
      primary={
        daysTotal !== null ? `Day ${daysElapsed} of ${daysTotal}` : `${daysElapsed} days running`
      }
      sub={`Started ${dateLabel(start)}${end ? ` · ends ${dateLabel(end)}` : ' · open-ended'}`}
      pct={timePct ?? 0}
      neutral={timePct === null}
      rightLabel="CTR"
      rightValue={`${ctr.toFixed(2)}%`}
    />
  )
}

interface TargetingSummaryProps {
  targeting: Targeting | null
}

function TargetingSummary({ targeting }: TargetingSummaryProps): React.JSX.Element {
  return (
    <SectionCard icon={CampaignsIcon} title="Targeting summary">
      {!targeting || isEmpty(targeting) ? (
        <p className="text-muted-foreground text-[11px]">No targeting configured yet.</p>
      ) : (
        <div className="grid gap-2.5 lg:grid-cols-2">
          <DeviceRow label="Devices" devices={targeting.deviceTypes ?? []} empty="Any" />
          <GeoRow label="Geos" codes={targeting.geos ?? []} empty="Worldwide" />
        </div>
      )}
    </SectionCard>
  )
}

export function CampaignOverview({ campaign, metrics, rangeDays = 30 }: Props): React.JSX.Element {
  return (
    <div className="flex flex-col gap-3">
      <CampaignTabHeader
        title="Overview"
        description="Live KPIs, budget and schedule pacing, plus the configuration driving this campaign."
      />

      <KpiStrip kpis={buildKpis(metrics)} rangeDays={rangeDays} />

      <div className="grid gap-3 lg:grid-cols-2">
        <BudgetPacingCard campaign={campaign} metrics={metrics} />
        <SchedulePacingCard campaign={campaign} metrics={metrics} />
      </div>

      <TargetingSummary targeting={campaign.targeting} />

      <CampaignOverviewConfig campaign={campaign} />
    </div>
  )
}

function isEmpty(t: Targeting): boolean {
  return t.deviceTypes.length === 0 && t.geos.length === 0
}
