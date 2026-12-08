'use client'

import type { Objective, Vertical } from '@prisma/client'

import { Card, CardContent } from '@/components/ui/card'
import type { WizardState } from '@/hooks/useCampaignWizard'
import { IdBadgeIcon, PlayIcon } from '@/icons'
import { VERTICAL_OPTIONS } from '@/lib/campaignOptions'
import { recommendationsFor } from '@/lib/campaignSmart'

import { ObjectiveCards } from './ObjectiveCards'
import { RecommendedBadge } from './RecommendedBadge'
import { WizardStepSection as Section } from './WizardStepSection'
import { SelectField, TextField, TextareaField } from './form-fields'

interface Props {
  state: WizardState
  applyObjective: (objective: Objective) => void
  update: (patch: Partial<WizardState>) => void
}

type CampaignStatusDraft = 'DRAFT' | 'ACTIVE'

const STATUS_OPTIONS: { value: CampaignStatusDraft; label: string; desc: string }[] = [
  { value: 'DRAFT', label: 'Save as draft', desc: 'Review before launching' },
  { value: 'ACTIVE', label: 'Launch now', desc: 'Start delivering immediately' },
]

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
  return (
    <div className="grid grid-cols-2 gap-3">
      <TextField
        label="Campaign name"
        value={state.name}
        onChange={v => update({ name: v })}
        placeholder="Q4 Product Launch"
        required
        span={2}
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

function LaunchOptions({ state, update }: FieldsProps): React.JSX.Element {
  return (
    <div className="grid grid-cols-2 gap-2">
      {STATUS_OPTIONS.map(opt => {
        const active = state.status === opt.value
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => update({ status: opt.value })}
            className={`rounded-lg border p-2.5 text-left transition-all ${
              active
                ? 'border-[#37322F] bg-[#37322F] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(55,50,47,0.18)]'
                : 'border-[rgba(55,50,47,0.15)] bg-white hover:border-[rgba(55,50,47,0.25)] hover:bg-[#F7F4F1]'
            }`}
          >
            <div className={`text-xs font-semibold ${active ? 'text-white' : 'text-[#37322F]'}`}>
              {opt.label}
            </div>
            <div
              className={`mt-0.5 text-[10px] leading-tight ${active ? 'text-white/65' : 'text-muted-foreground'}`}
            >
              {opt.desc}
            </div>
          </button>
        )
      })}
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

          <Section
            icon={PlayIcon}
            tint="bg-[#E8F5E9] text-[#15803D]"
            title="Launch"
            badge={<RecommendedBadge label="Draft" tone="subtle" />}
          >
            <LaunchOptions state={state} update={update} />
          </Section>
        </CardContent>
      </Card>
    </div>
  )
}
