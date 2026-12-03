import type { Campaign, Targeting, Creative } from "@prisma/client"
import { objectiveLabel } from "@/lib/campaignOptions"
import { formatInr, formatCompact } from "@/lib/money"
import { DeviceRow, GeoRow } from "./TargetingRows"
import { CampaignTabHeader } from "./CampaignTabHeader"
import {
  KpiStrip,
  PacingCard,
  SectionCard,
  Field,
  dateLabel,
} from "./CampaignOverviewParts"
import {
  SpendIcon,
  EyeScannerIcon,
  ClicksIcon,
  GoalsIcon,
  GaugeIcon,
  CalendarCheckIcon,
  CampaignsIcon,
  GearIcon,
} from "@/icons"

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

export function CampaignOverview({ campaign, metrics, rangeDays = 30 }: Props): React.JSX.Element {
  const spent = metrics.spendMicros
  const budget = Number(campaign.budgetMicros)
  const spentPct = Math.min(100, Math.round((spent / Math.max(1, budget)) * 100))
  const remaining = Math.max(0, budget - spent)

  const start = campaign.startDate
  const end = campaign.endDate
  const now = Date.now()
  const totalMs = end ? Math.max(1, end.getTime() - start.getTime()) : null
  const elapsedMs = Math.max(0, Math.min(totalMs ?? Infinity, now - start.getTime()))
  const timePct = totalMs ? Math.round((elapsedMs / totalMs) * 100) : null
  const daysElapsed = Math.floor(elapsedMs / (24 * 60 * 60 * 1000))
  const daysTotal = totalMs ? Math.floor(totalMs / (24 * 60 * 60 * 1000)) : null

  const ctr = metrics.impressions > 0 ? (metrics.clicks / metrics.impressions) * 100 : 0
  const cpm = metrics.impressions > 0 ? (spent / metrics.impressions) * 1000 : 0
  const convRate = metrics.clicks > 0 ? (metrics.conversions / metrics.clicks) * 100 : 0

  const KPIS = [
    { label: "Spend", value: formatInr(spent, { compact: true }), icon: SpendIcon, tint: "bg-[#FFF3E8] text-[#C2410C]" },
    { label: "Impressions", value: formatCompact(metrics.impressions), icon: EyeScannerIcon, tint: "bg-[#EAF1FF] text-[#1E40AF]" },
    { label: "Clicks", value: formatCompact(metrics.clicks), icon: ClicksIcon, tint: "bg-[#F0E8FF] text-[#6D28D9]" },
    { label: "Conversions", value: formatCompact(metrics.conversions), icon: GoalsIcon, tint: "bg-[#E8F5E9] text-[#15803D]" },
    { label: "Conv. rate", value: `${convRate.toFixed(2)}%`, icon: GaugeIcon, tint: "bg-[#FFF7E0] text-[#A16207]" },
  ]

  return (
    <div className="flex flex-col gap-3">
      <CampaignTabHeader
        title="Overview"
        description="Live KPIs, budget and schedule pacing, plus the configuration driving this campaign."
      />

      <KpiStrip kpis={KPIS} rangeDays={rangeDays} />

      <div className="grid gap-3 lg:grid-cols-2">
        <PacingCard
          icon={SpendIcon}
          label="Budget pacing"
          primary={`${formatInr(spent)} of ${formatInr(budget)}`}
          sub={`${formatInr(remaining)} remaining · ${spentPct}% spent`}
          pct={spentPct}
          warn={spentPct >= 90}
          rightLabel="CPM realized"
          rightValue={cpm > 0 ? formatInr(Math.round(cpm)) : "—"}
        />
        <PacingCard
          icon={CalendarCheckIcon}
          label="Schedule pacing"
          primary={daysTotal != null ? `Day ${daysElapsed} of ${daysTotal}` : `${daysElapsed} days running`}
          sub={`Started ${dateLabel(start)}${end ? ` · ends ${dateLabel(end)}` : " · open-ended"}`}
          pct={timePct ?? 0}
          neutral={timePct == null}
          rightLabel="CTR"
          rightValue={`${ctr.toFixed(2)}%`}
        />
      </div>

      <SectionCard icon={CampaignsIcon} title="Targeting summary">
        {!campaign.targeting || isEmpty(campaign.targeting) ? (
          <p className="text-[11px] text-muted-foreground">No targeting configured yet.</p>
        ) : (
          <div className="grid gap-2.5 lg:grid-cols-2">
            <DeviceRow label="Devices" devices={campaign.targeting.deviceTypes ?? []} empty="Any" />
            <GeoRow label="Geos" codes={campaign.targeting.geos ?? []} empty="Worldwide" />
          </div>
        )}
      </SectionCard>

      <SectionCard icon={GearIcon} title="Configuration">
        <div className="grid grid-cols-2 gap-x-6 gap-y-3 lg:grid-cols-4">
          <Field label="Objective" value={objectiveLabel(campaign.objective)} />
          <Field label="Pricing" value={campaign.pricingModel} />
          <Field label="Bid strategy" value={campaign.bidStrategy.replace(/_/g, " ").toLowerCase()} capitalize />
          <Field label="Pacing" value={campaign.pacing.toLowerCase()} capitalize />
          <Field label="Budget" value={formatInr(budget)} />
          <Field label="Daily cap" value={campaign.dailyCapMicros ? formatInr(Number(campaign.dailyCapMicros)) : "—"} />
          <Field label={`Bid (${campaign.pricingModel})`} value={formatInr(Number(campaign.bidMicros))} />
          <Field
            label="Frequency cap"
            value={
              campaign.frequencyCapPerUser
                ? `${campaign.frequencyCapPerUser}/${campaign.frequencyCapHours ?? 24}h per user`
                : "—"
            }
          />
          <Field
            label="Attribution window"
            value={campaign.conversionWindowDays ? `${campaign.conversionWindowDays} days` : "—"}
          />
          <Field label="Creatives" value={`${campaign.creatives.length} live`} />
          <Field label="Created" value={dateLabel(campaign.createdAt)} />
          <Field
            label="Brand safety"
            value={campaign.brandSafetyKeywords.length ? `${campaign.brandSafetyKeywords.length} keywords` : "—"}
          />
        </div>
        {campaign.description && (
          <div className="mt-4 pt-3 border-t border-dashed border-[rgba(55,50,47,0.1)]">
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Description</div>
            <p className="text-xs text-[#37322F] leading-relaxed">{campaign.description}</p>
          </div>
        )}
      </SectionCard>
    </div>
  )
}

function isEmpty(t: Targeting): boolean {
  return t.deviceTypes.length === 0 && t.geos.length === 0
}
