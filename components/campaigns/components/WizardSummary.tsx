'use client'

import type { WizardState } from '@/hooks/useCampaignWizard'
import { CalendarCheckIcon, CampaignsIcon, GaugeIcon, ImageSparkleIcon, SpendIcon } from '@/icons'
import { objectiveLabel, verticalLabel } from '@/lib/campaignOptions'
import { formatInr, inrToMicros } from '@/lib/money'
import { plural } from '@/lib/plural'
import type { SetupProgress } from '@/lib/setupProgress'

import { ForecastPanel } from './ForecastPanel'
import { SetupScoreRing } from './SetupScoreRing'
import { WizardSummaryRow as Row, WizardSummarySection as Section } from './WizardSummarySection'

interface Props {
  state: WizardState
  step: number
  score: SetupProgress
  savedLabel: string
}

function fmtMoney(v: string): string {
  const n = Number(v)
  if (!v || Number.isNaN(n)) return '—'
  return formatInr(inrToMicros(n))
}

function readable(v: string): string {
  return v.replace(/_/g, ' ').toLowerCase()
}

interface StepSectionsProps {
  state: WizardState
  step: number
}

interface SetupHeaderProps {
  score: SetupProgress
  savedLabel: string
}

function SetupHeader({ score, savedLabel }: SetupHeaderProps): React.JSX.Element {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-[rgba(55,50,47,0.1)] bg-[#F7F4F1] px-2 py-1.5">
      <SetupScoreRing score={score.percent} />
      <div className="min-w-0">
        <div className="text-[10px] font-semibold tracking-widest text-[#37322F] uppercase">
          Setup
        </div>
        <div className="text-[10px] text-[#37322F]/80">
          {score.done} of {score.total} steps done
        </div>
        {savedLabel && (
          <div className="text-muted-foreground/80 mt-0.5 truncate text-[9px] leading-tight">
            {savedLabel}
          </div>
        )}
      </div>
    </div>
  )
}

function CampaignBudgetSections({ state, step }: StepSectionsProps): React.JSX.Element {
  return (
    <>
      <Section
        icon={CampaignsIcon}
        title="Campaign"
        active={step === 1}
        done={step > 1}
        tint="bg-[#E3F2EF] text-[#0F766E]"
      >
        <Row label="Name" value={state.name || 'Untitled'} muted={!state.name} />
        <Row label="Objective" value={objectiveLabel(state.objective)} />
        <Row label="Vertical" value={verticalLabel(state.vertical)} />
      </Section>

      <Section
        icon={SpendIcon}
        title="Budget"
        active={step === 2}
        done={step > 2}
        tint="bg-[#E8F5E9] text-[#15803D]"
      >
        <Row label="Total" value={fmtMoney(state.budgetInr)} muted={!state.budgetInr} />
        <Row
          label={`Bid · ${state.pricingModel}`}
          value={fmtMoney(state.bidInr)}
          muted={!state.bidInr}
        />
        {state.dailyCapInr && <Row label="Daily cap" value={fmtMoney(state.dailyCapInr)} />}
      </Section>
    </>
  )
}

function ScheduleSection({ state, step }: StepSectionsProps): React.JSX.Element {
  return (
    <Section
      icon={CalendarCheckIcon}
      title="Schedule"
      active={step === 2}
      done={step > 2}
      tint="bg-[#FFF3E8] text-[#C2410C]"
    >
      <Row
        label="Runs"
        value={
          state.endDate
            ? `${state.startDate} → ${state.endDate}`
            : `${state.startDate || '—'} · open`
        }
        muted={!state.startDate}
      />
      <Row label="Pacing" value={readable(state.pacing)} />
    </Section>
  )
}

function AdGroupSection({ state, step }: StepSectionsProps): React.JSX.Element {
  const geoCount = state.geos
    .split(/[\s,]+/)
    .map(g => g.trim().toUpperCase())
    .filter(g => g.length === 2).length

  return (
    <Section
      icon={GaugeIcon}
      title="Ad Group"
      active={step === 3}
      done={step > 3}
      tint="bg-[#EAF1FF] text-[#1E40AF]"
    >
      <Row
        label="Geos"
        value={geoCount ? plural(geoCount, 'country', 'countries') : 'Worldwide'}
        muted={geoCount === 0}
      />
      <Row
        label="Devices"
        value={state.deviceTypes.length ? plural(state.deviceTypes.length, 'device type') : 'All'}
        muted={state.deviceTypes.length === 0}
      />
      <Row
        label="Frequency"
        value={state.freqCap ? `${state.freqCap}/${state.freqHours}h` : '—'}
        muted={!state.freqCap}
      />
    </Section>
  )
}

function CreativesSection({ state, step }: StepSectionsProps): React.JSX.Element {
  return (
    <Section
      icon={ImageSparkleIcon}
      title="Creatives"
      active={step === 4}
      done={step > 4}
      tint="bg-[#FFE8F0] text-[#BE185D]"
    >
      {state.ads.length === 0 ? (
        <Row label="Ads" value="None yet" muted />
      ) : (
        state.ads.map(ad => <Row key={ad.id} label={ad.name} value={ad.format} />)
      )}
    </Section>
  )
}

export function WizardSummary({ state, step, score, savedLabel }: Props): React.JSX.Element {
  return (
    <div className="sticky top-3 space-y-2">
      <SetupHeader score={score} savedLabel={savedLabel} />

      <ForecastPanel state={state} />

      <CampaignBudgetSections state={state} step={step} />

      <ScheduleSection state={state} step={step} />

      <AdGroupSection state={state} step={step} />

      <CreativesSection state={state} step={step} />
    </div>
  )
}
