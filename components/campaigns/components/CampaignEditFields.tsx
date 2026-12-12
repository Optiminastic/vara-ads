'use client'

import type { Vertical } from '@prisma/client'

import { Textarea } from '@/components/ui/textarea'
import { VERTICAL_OPTIONS } from '@/lib/campaignOptions'

import { CampaignEditBudgetSection } from './CampaignEditBudgetSection'
import { CampaignEditSection } from './CampaignEditSection'
import { DatePickerField } from './DatePickerField'
import { FrequencyWindowField } from './FrequencyWindowField'
import type { CampaignEditFormState } from './campaignEditFormState'
import { SelectField, TextField } from './form-fields'

const VERTICALS: { value: Vertical; label: string }[] = VERTICAL_OPTIONS.map(
  ({ value, label }) => ({
    value,
    label,
  }),
)

interface FieldsProps {
  form: CampaignEditFormState
  patch: (p: Partial<CampaignEditFormState>) => void
}

interface CampaignEditFieldsProps extends FieldsProps {
  reservedMicros: number
}

function BasicsSection({ form, patch }: FieldsProps): React.JSX.Element {
  return (
    <CampaignEditSection title="Basics">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TextField
          label="Campaign name"
          value={form.name}
          onChange={v => patch({ name: v })}
          required
        />
        <SelectField
          label="Vertical"
          value={form.vertical}
          onChange={v => patch({ vertical: v as Vertical })}
          options={VERTICALS}
        />
      </div>
      <div className="grid grid-cols-1 gap-3">
        <div className="space-y-1.5">
          <label className="text-muted-foreground text-[10px] tracking-widest uppercase">
            Description
          </label>
          <Textarea
            rows={3}
            value={form.description}
            onChange={e => patch({ description: e.target.value })}
            className="text-xs"
            placeholder="Optional context for your team"
          />
        </div>
      </div>
    </CampaignEditSection>
  )
}

function ScheduleSection({ form, patch }: FieldsProps): React.JSX.Element {
  return (
    <CampaignEditSection title="Schedule & frequency">
      <div className="grid grid-cols-2 gap-3">
        <DatePickerField
          label="Start date"
          value={form.startDate}
          onChange={v => patch({ startDate: v })}
        />
        <DatePickerField
          label="End date"
          value={form.endDate}
          onChange={v => patch({ endDate: v })}
          placeholder="Open-ended"
          hint="Leave blank to run indefinitely"
        />
        <TextField
          label="Frequency cap (per user)"
          value={form.frequencyCapPerUser}
          onChange={v => patch({ frequencyCapPerUser: v })}
          type="number"
          min={1}
          step="1"
          placeholder="Optional"
        />
        <FrequencyWindowField
          value={form.frequencyCapHours}
          onChange={v => patch({ frequencyCapHours: v })}
          enabled={form.frequencyCapPerUser !== ''}
        />
      </div>
    </CampaignEditSection>
  )
}

function BrandSafetySection({ form, patch }: FieldsProps): React.JSX.Element {
  return (
    <CampaignEditSection title="Brand safety">
      <div className="space-y-1.5">
        <label className="text-muted-foreground text-[10px] tracking-widest uppercase">
          Excluded keywords
        </label>
        <Textarea
          rows={2}
          value={form.brandSafetyKeywords}
          onChange={e => patch({ brandSafetyKeywords: e.target.value })}
          placeholder="Comma-separated (e.g. gambling, casino, adult)"
          className="text-xs"
        />
        <p className="text-muted-foreground text-[10px]">
          Bids won&apos;t serve on pages matching these keywords.
        </p>
      </div>
    </CampaignEditSection>
  )
}

/** The settings sections of the campaign edit form. */
export function CampaignEditFields({
  form,
  patch,
  reservedMicros,
}: CampaignEditFieldsProps): React.JSX.Element {
  return (
    <>
      <BasicsSection form={form} patch={patch} />

      <CampaignEditBudgetSection form={form} patch={patch} reservedMicros={reservedMicros} />

      <ScheduleSection form={form} patch={patch} />

      <BrandSafetySection form={form} patch={patch} />
    </>
  )
}
