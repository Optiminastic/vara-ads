'use client'

import type { BidStrategy, Pacing, PricingModel } from '@prisma/client'

import { bidFieldFor, optionsForObjective } from '@/lib/campaignBidding'
import { formatInr } from '@/lib/money'

import { CampaignEditSection } from './CampaignEditSection'
import type { CampaignEditFormState } from './campaignEditFormState'
import { SegmentedField, TextField } from './form-fields'

const PRICING_MODELS: { value: PricingModel; label: string; desc: string }[] = [
  { value: 'CPM', label: 'CPM', desc: 'Pay per 1,000 impressions' },
  { value: 'CPC', label: 'CPC', desc: 'Pay per click' },
  { value: 'CPA', label: 'CPA', desc: 'Pay per conversion' },
]

const BID_STRATEGIES: { value: BidStrategy; label: string; desc: string }[] = [
  { value: 'MANUAL', label: 'Manual', desc: 'Fixed bid you control' },
  { value: 'AUTO', label: 'Auto', desc: 'Engine adjusts within budget' },
  { value: 'MAX_CONVERSIONS', label: 'Max conversions', desc: 'Spend for max conversions' },
  { value: 'TARGET_CPA', label: 'Target CPA', desc: 'Hit a target cost-per-action' },
]

const PACINGS: { value: Pacing; label: string; desc: string }[] = [
  { value: 'STANDARD', label: 'Standard', desc: 'Smooth spend across the day' },
  { value: 'EVEN', label: 'Even', desc: 'Strictly equal hourly spend' },
  { value: 'ACCELERATED', label: 'Accelerated', desc: 'Spend ASAP' },
]

interface FieldsProps {
  form: CampaignEditFormState
  patch: (p: Partial<CampaignEditFormState>) => void
}

interface CampaignEditBudgetSectionProps extends FieldsProps {
  reservedMicros: number
}

function EditBidField({ form, patch }: FieldsProps): React.JSX.Element {
  const field = bidFieldFor(form.bidStrategy)
  if (!field.show) {
    return <p className="text-muted-foreground col-span-2 text-[10px]">{field.hint}</p>
  }
  return (
    <TextField
      label={field.label}
      value={form.bidInr}
      onChange={v => patch({ bidInr: v })}
      type="number"
      min={1}
      step="0.01"
      prefix="₹"
      suffix={form.pricingModel}
      hint={field.hint}
      required
    />
  )
}

function BidFields({ form, patch }: FieldsProps): React.JSX.Element {
  return (
    <>
      <EditBidField form={form} patch={patch} />
      <SegmentedField
        label="Pricing model"
        value={form.pricingModel}
        onChange={v => patch({ pricingModel: v as PricingModel })}
        options={optionsForObjective(PRICING_MODELS, form.objective)}
        span={2}
      />
      <SegmentedField
        label="Bid strategy"
        value={form.bidStrategy}
        onChange={v => patch({ bidStrategy: v as BidStrategy })}
        options={optionsForObjective(BID_STRATEGIES, form.objective)}
        span={2}
        columns={4}
      />
      <SegmentedField
        label="Pacing"
        value={form.pacing}
        onChange={v => patch({ pacing: v as Pacing })}
        options={PACINGS}
        span={2}
      />
    </>
  )
}

/** Budget & bidding block of the campaign edit form. */
export function CampaignEditBudgetSection({
  form,
  patch,
  reservedMicros,
}: CampaignEditBudgetSectionProps): React.JSX.Element {
  return (
    <CampaignEditSection title="Budget & bidding">
      <div className="grid grid-cols-2 gap-3">
        <TextField
          label="Total budget"
          value={form.budgetInr}
          onChange={v => patch({ budgetInr: v })}
          type="number"
          min={500}
          step="0.01"
          prefix="₹"
          required
          hint={`Currently reserved: ${formatInr(reservedMicros)}`}
        />
        <TextField
          label="Daily cap"
          value={form.dailyCapInr}
          onChange={v => patch({ dailyCapInr: v })}
          type="number"
          min={100}
          step="0.01"
          prefix="₹"
          placeholder="Optional"
        />
        <BidFields form={form} patch={patch} />
      </div>
    </CampaignEditSection>
  )
}
