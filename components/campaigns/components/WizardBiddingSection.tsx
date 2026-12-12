'use client'

import type { BidStrategy, Pacing, PricingModel } from '@prisma/client'

import { Button } from '@/components/ui/button'
import type { WizardState } from '@/hooks/useCampaignWizard'
import { GaugeIcon } from '@/icons'
import { bidFieldFor, optionsForObjective } from '@/lib/campaignBidding'
import { recommendationsFor } from '@/lib/campaignSmart'

import { RecommendedBadge } from './RecommendedBadge'
import { useFieldError } from './WizardErrorsContext'
import { WizardStepSection as Section } from './WizardStepSection'
import { SegmentedField, TextField } from './form-fields'

interface Props {
  state: WizardState
  update: (patch: Partial<WizardState>) => void
}

const PRICING_MODELS: { value: PricingModel; label: string; desc: string }[] = [
  { value: 'CPM', label: 'CPM', desc: 'Pay per 1,000 impressions' },
  { value: 'CPC', label: 'CPC', desc: 'Pay per click' },
  { value: 'CPA', label: 'CPA', desc: 'Pay per conversion' },
]

const BID_STRATEGIES: { value: BidStrategy; label: string; desc: string }[] = [
  { value: 'MANUAL', label: 'Manual', desc: 'Fixed bid you set' },
  { value: 'AUTO', label: 'Auto', desc: 'Engine adjusts within budget' },
  { value: 'MAX_CONVERSIONS', label: 'Max conversions', desc: 'Spend budget for max conversions' },
  { value: 'TARGET_CPA', label: 'Target CPA', desc: 'Hit a target cost-per-acquisition' },
]

const PACING_OPTIONS: { value: Pacing; label: string; desc: string }[] = [
  { value: 'STANDARD', label: 'Standard', desc: 'Smooth spend across the day' },
  { value: 'EVEN', label: 'Even', desc: 'Strictly equal hourly spend' },
  { value: 'ACCELERATED', label: 'Accelerated', desc: 'Spends the daily cap as early as possible' },
]

const BID_STRATEGY_LABELS: Record<BidStrategy, string> = {
  MANUAL: 'Manual',
  AUTO: 'Auto',
  MAX_CONVERSIONS: 'Max conversions',
  TARGET_CPA: 'Target CPA',
}

const PACING_LABELS: Record<Pacing, string> = {
  STANDARD: 'Standard',
  EVEN: 'Even',
  ACCELERATED: 'Accelerated',
}

function recHint(matches: boolean, recommended: string): string {
  return matches ? 'Matches recommendation' : `Recommended: ${recommended}`
}

interface RecRowProps {
  matches: boolean
  recLabel: string
  onApply: () => void
}

function RecRow({ matches, recLabel, onApply }: RecRowProps): React.JSX.Element {
  if (matches) {
    return (
      <div className="col-span-2 flex items-center gap-1.5 rounded-md border border-[#BBE3C0] bg-[#F0FAF1] px-2 py-1.5 text-[10px] text-[#15803D]">
        <RecommendedBadge label="Optimized" tone="subtle" />
        <span className="opacity-80">Matches recommended setup.</span>
      </div>
    )
  }
  return (
    <div className="col-span-2 flex flex-wrap items-center gap-2 rounded-md border border-[#E0D4FF] bg-[#F5EFFF] px-2 py-1.5">
      <RecommendedBadge label="Tip" tone="default" />
      <span className="text-[10px] text-[#115E59]">
        Try <span className="font-semibold">{recLabel}</span>
      </span>
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={onApply}
        className="ml-auto h-6 rounded-full border-[#E0D4FF] bg-white px-2.5 text-[10px] text-[#115E59] hover:bg-[#F5EFFF]"
      >
        Apply
      </Button>
    </div>
  )
}

function BidStrategyFields({ state, update }: Props): React.JSX.Element {
  const recs = recommendationsFor(state.objective)
  return (
    <>
      <SegmentedField
        label="Pricing model"
        value={state.pricingModel}
        onChange={v => update({ pricingModel: v as PricingModel })}
        options={optionsForObjective(PRICING_MODELS, state.objective)}
        span={2}
        hint={recHint(state.pricingModel === recs.pricingModel, recs.pricingModel)}
      />
      <SegmentedField
        label="Bid strategy"
        value={state.bidStrategy}
        onChange={v => update({ bidStrategy: v as BidStrategy })}
        options={optionsForObjective(BID_STRATEGIES, state.objective)}
        span={2}
        columns={4}
        hint={recHint(
          state.bidStrategy === recs.bidStrategy,
          BID_STRATEGY_LABELS[recs.bidStrategy],
        )}
      />
      <SegmentedField
        label="Pacing"
        value={state.pacing}
        onChange={v => update({ pacing: v as Pacing })}
        options={PACING_OPTIONS}
        span={2}
        hint={recHint(state.pacing === recs.pacing, PACING_LABELS[recs.pacing])}
      />
    </>
  )
}

/** The bid input, worded for the bid strategy; hidden when bids are set automatically. */
function WizardBidField({ state, update }: Props): React.JSX.Element {
  const field = bidFieldFor(state.bidStrategy)
  const bidError = useFieldError('bidInr')
  if (!field.show) {
    return (
      <p className="text-muted-foreground col-span-2 rounded-md border border-dashed border-[rgba(55,50,47,0.16)] px-2 py-1.5 text-[10px]">
        {field.hint}
      </p>
    )
  }
  return (
    <TextField
      label={field.label}
      value={state.bidInr}
      onChange={v => update({ bidInr: v })}
      type="number"
      min={1}
      step="0.01"
      required
      prefix="₹"
      suffix={state.pricingModel}
      hint={field.hint}
      error={bidError}
    />
  )
}

/** The Bidding section of the campaign wizard's budget step. */
export function WizardBiddingSection({ state, update }: Props): React.JSX.Element {
  const recs = recommendationsFor(state.objective)
  const biddingMatches =
    state.pricingModel === recs.pricingModel &&
    state.bidStrategy === recs.bidStrategy &&
    state.pacing === recs.pacing

  const recLabel = `${recs.pricingModel} · ${BID_STRATEGY_LABELS[recs.bidStrategy]} · ${PACING_LABELS[recs.pacing]}`

  const applyRecs = (): void =>
    update({
      pricingModel: recs.pricingModel,
      bidStrategy: recs.bidStrategy,
      pacing: recs.pacing,
    })

  return (
    <Section
      icon={GaugeIcon}
      tint="bg-[#EAF1FF] text-[#1E40AF]"
      title="Bidding"
      badge={biddingMatches ? <RecommendedBadge label="Optimized" tone="subtle" /> : undefined}
    >
      <div className="grid grid-cols-2 gap-3">
        <RecRow matches={biddingMatches} recLabel={recLabel} onApply={applyRecs} />
        <WizardBidField state={state} update={update} />
        <BidStrategyFields state={state} update={update} />
      </div>
    </Section>
  )
}
