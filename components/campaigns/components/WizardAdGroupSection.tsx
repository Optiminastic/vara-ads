'use client'

import { AdGroupAudiencePicker } from '@/components/ad-groups/components/AdGroupAudiencePicker'
import { ruleSummary } from '@/components/audiences/audienceSummary'
import type { WizardState } from '@/hooks/useCampaignWizard'
import type { SavedAudience } from '@/services/audiences'

import { useFieldError } from './WizardErrorsContext'
import { TextField } from './form-fields'

interface Props {
  state: WizardState
  update: (patch: Partial<WizardState>) => void
  audiences: SavedAudience[]
}

interface SummaryProps {
  audience: SavedAudience
}

/** What the chosen saved audience targets, so the step shows one set of rules. */
function AudienceRules({ audience }: SummaryProps): React.JSX.Element {
  return (
    <div className="col-span-2 grid gap-x-4 gap-y-1 rounded-md border border-[rgba(55,50,47,0.12)] bg-[#FAF8F5] px-3 py-2 sm:grid-cols-2">
      {ruleSummary(audience.rules).map(r => (
        <div key={r.label} className="flex gap-2 text-[11px]">
          <span className="text-muted-foreground w-16 shrink-0">{r.label}</span>
          <span className="truncate text-[#37322F]">{r.value}</span>
        </div>
      ))}
    </div>
  )
}

/** Names the ad group the wizard creates and lets it use a saved audience. */
export function WizardAdGroupSection({ state, update, audiences }: Props): React.JSX.Element {
  const chosen = audiences.find(a => a.id === state.audienceId)
  const nameError = useFieldError('adGroupName')
  return (
    <div className="grid grid-cols-2 gap-3">
      <TextField
        label="Ad group name"
        value={state.adGroupName}
        onChange={adGroupName => update({ adGroupName })}
        placeholder="Ad group 1"
        hint="Created with the campaign; add more ad groups later."
        error={nameError}
      />
      <AdGroupAudiencePicker
        audiences={audiences}
        value={state.audienceId}
        onChange={audienceId => update({ audienceId })}
        onCreateNew={() => window.open('/dashboard/audiences/new', '_blank', 'noopener')}
        noneLabel="No saved audience: pick countries and devices below"
      />
      {chosen && <AudienceRules audience={chosen} />}
    </div>
  )
}
