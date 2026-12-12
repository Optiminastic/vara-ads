'use client'

import type { Campaign } from '@prisma/client'

import { StepScrollFrame } from '@/components/StepScrollFrame'
import { AssetPickerCard } from '@/components/assets/AssetPickerCard'
import { type AdGroupFormState, useAdGroupForm } from '@/hooks/useAdGroupForm'

import type { AudienceOption } from './AdGroupAudiencePicker'
import { AdGroupFormFooter } from './AdGroupFormFooter'
import { AdGroupStepBasics } from './AdGroupStepBasics'
import { AdGroupStepNav } from './AdGroupStepNav'
import { AdGroupStepSettings } from './AdGroupStepSettings'

interface Props {
  campaigns: Pick<Campaign, 'id' | 'name'>[]
  audiences: AudienceOption[]
  defaultCampaignId?: string
  audienceId?: string
  resume?: boolean
}

interface StepContentProps {
  step: number
  state: AdGroupFormState
  update: (patch: Partial<AdGroupFormState>) => void
  campaigns: Pick<Campaign, 'id' | 'name'>[]
  audiences: AudienceOption[]
  onCreateAudience: () => void
}

function AdGroupStepContent({
  step,
  state,
  update,
  campaigns,
  audiences,
  onCreateAudience,
}: StepContentProps): React.JSX.Element {
  return (
    <>
      {step === 1 && (
        <AdGroupStepBasics
          state={state}
          update={update}
          campaigns={campaigns}
          audiences={audiences}
          onCreateAudience={onCreateAudience}
        />
      )}
      {step === 2 && <AdGroupStepSettings state={state} update={update} />}
      {step === 2 && (
        <AssetPickerCard
          value={state.assets}
          onChange={assets => update({ assets })}
          description="Folders and files this ad group uses. You can change them later on the ad group page."
        />
      )}
    </>
  )
}

export function AdGroupForm({
  campaigns,
  audiences,
  defaultCampaignId = '',
  audienceId,
  resume,
}: Props): React.JSX.Element {
  const form = useAdGroupForm({
    defaultCampaignId,
    ...(audienceId && { audienceId }),
    ...(resume && { resume }),
  })
  const { step, state, error, update } = form

  return (
    <StepScrollFrame step={step} className="flex max-w-2xl flex-col gap-3">
      <AdGroupStepNav step={step} furthestStep={form.furthestStep} goTo={form.goTo} />

      <AdGroupStepContent
        step={step}
        state={state}
        update={update}
        campaigns={campaigns}
        audiences={audiences}
        onCreateAudience={form.createAudience}
      />

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      <AdGroupFormFooter
        step={step}
        loading={form.loading}
        active={state.status === 'ACTIVE'}
        back={form.back}
        next={form.next}
        submit={form.submit}
      />
    </StepScrollFrame>
  )
}
