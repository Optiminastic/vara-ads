'use client'

import type { Objective, Vertical } from '@prisma/client'

import { Card, CardContent } from '@/components/ui/card'
import type { WizardState } from '@/hooks/useCampaignWizard'
import { IdBadgeIcon } from '@/icons'
import { VERTICAL_OPTIONS } from '@/lib/campaignOptions'
import { recommendationsFor } from '@/lib/campaignSmart'

import { ObjectiveCards } from './ObjectiveCards'
import { useFieldError } from './WizardErrorsContext'
import { WizardStepSection as Section } from './WizardStepSection'
import { SelectField, TextField, TextareaField } from './form-fields'

interface Props {
  state: WizardState
  applyObjective: (objective: Objective) => void
  update: (patch: Partial<WizardState>) => void
}

interface ObjectiveTipProps {
  rationale: string
}

function ObjectiveTip({ rationale }: ObjectiveTipProps): React.JSX.Element {
  return (
    <p className="rounded-md border border-[#E0D4FF] bg-[#F5EFFF] px-2 py-1.5 text-[10px] leading-snug text-[#115E59]">
      <span className="font-semibold">Tip · </span>
      <span className="opacity-80">{rationale}</span>
    </p>
  )
}

interface FieldsProps {
  state: WizardState
  update: (patch: Partial<WizardState>) => void
}

function IdentityFields({ state, update }: FieldsProps): React.JSX.Element {
  const nameError = useFieldError('name')
  return (
    <div className="grid grid-cols-2 gap-3">
      <TextField
        label="Campaign name"
        value={state.name}
        onChange={v => update({ name: v })}
        placeholder="Q4 Product Launch"
        required
        span={2}
        error={nameError}
      />
      <SelectField
        label="Vertical"
        value={state.vertical}
        onChange={v => update({ vertical: v as Vertical })}
        options={VERTICAL_OPTIONS}
        span={2}
      />
      <TextareaField
        label="Description"
        value={state.description}
        onChange={v => update({ description: v })}
        placeholder="Internal note (optional)"
        rows={2}
      />
    </div>
  )
}

export function WizardStepCampaign({ state, applyObjective, update }: Props): React.JSX.Element {
  const recs = recommendationsFor(state.objective)

  return (
    <div className="space-y-3">
      <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
        <CardContent className="p-4">
          <ObjectiveCards selected={state.objective} onSelect={applyObjective} />
          <div className="mt-3">
            <ObjectiveTip rationale={recs.rationale} />
          </div>
        </CardContent>
      </Card>

      <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
        <CardContent className="space-y-3 p-4">
          <Section icon={IdBadgeIcon} tint="bg-[#E3F2EF] text-[#0F766E]" title="Identity">
            <IdentityFields state={state} update={update} />
          </Section>
        </CardContent>
      </Card>
    </div>
  )
}
