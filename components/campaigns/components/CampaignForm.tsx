'use client'

import { useState } from 'react'

import { StepScrollFrame } from '@/components/StepScrollFrame'
import { CreativePickerCard } from '@/components/creatives/CreativePickerCard'
import { Button } from '@/components/ui/button'
import { type WizardHook, useCampaignWizard } from '@/hooks/useCampaignWizard'
import { useWalletAvailable } from '@/hooks/useWalletAvailable'
import { formatSavedAgo } from '@/hooks/useWizardAutosave'
import { launchFunds } from '@/lib/launchFunds'
import { fieldsToFix } from '@/lib/wizardFieldErrors'

import { CampaignFormFooter } from './CampaignFormFooter'
import { CampaignFormSteps } from './CampaignFormSteps'
import { WizardErrorsProvider } from './WizardErrorsContext'
import { WizardLaunchCheck } from './WizardLaunchCheck'
import { WizardReview } from './WizardReview'
import { WizardStepAds } from './WizardStepAds'
import { WizardStepBudget } from './WizardStepBudget'
import { WizardStepCampaign } from './WizardStepCampaign'
import { WizardStepTargeting } from './WizardStepTargeting'
import { WizardSummary } from './WizardSummary'

interface BannerProps {
  invalid: number
  onRestore: () => void
  onDiscard: () => void
}

function DraftBanner({ invalid, onRestore, onDiscard }: BannerProps): React.JSX.Element {
  return (
    <div className="flex items-center justify-between gap-2 rounded-md border border-[rgba(55,50,47,0.15)] bg-[#F0ECE6]/70 px-3 py-2 text-[11px]">
      <span className="text-[#37322F]">
        <span className="font-semibold">Unfinished draft found.</span>{' '}
        <span className="text-muted-foreground">
          Pick up where you left off?
          {invalid > 0 && ` ${fieldsToFix(invalid)}; they'll be highlighted.`}
        </span>
      </span>
      <div className="flex items-center gap-1.5">
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="h-6 rounded-full px-3 text-[10px]"
          onClick={onDiscard}
        >
          Discard
        </Button>
        <Button
          type="button"
          size="sm"
          className="h-6 rounded-full bg-[#37322F] px-3 text-[10px] text-[#FAFAF8] hover:bg-[#2A2520]"
          onClick={onRestore}
        >
          Restore
        </Button>
      </div>
    </div>
  )
}

interface StepContentProps {
  w: WizardHook
}

function StepContent({ w }: StepContentProps): React.JSX.Element {
  const adHandlers = { addAd: w.addAd, removeAd: w.removeAd, updateAd: w.updateAd }
  return (
    <>
      {w.step === 1 && (
        <WizardStepCampaign state={w.state} applyObjective={w.applyObjective} update={w.update} />
      )}
      {w.step === 2 && <WizardStepBudget state={w.state} update={w.update} />}
      {w.step === 3 && <WizardStepTargeting state={w.state} update={w.update} />}
      {w.step === 4 && (
        <CreativePickerCard
          value={w.state.creativeIds}
          onChange={creativeIds => w.update({ creativeIds })}
        />
      )}
      {w.step === 4 && <WizardStepAds state={w.state} handlers={adHandlers} />}
      {w.step === 5 && <WizardReview state={w.state} />}
    </>
  )
}

interface StepErrorBarProps {
  message: string
}

function StepErrorBar({ message }: StepErrorBarProps): React.JSX.Element {
  return (
    <div
      role="alert"
      className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
    >
      {message}
    </div>
  )
}

function StepsBar({ w }: StepContentProps): React.JSX.Element {
  return (
    <div className="rounded-xl border border-[rgba(55,50,47,0.12)] bg-white/60 shadow-[0_1px_0_rgba(255,255,255,0.6)]">
      <CampaignFormSteps current={w.step} furthest={w.furthestStep} goTo={w.goTo} />
    </div>
  )
}

function savedLabelFor(w: WizardHook): string {
  if (w.saveFailed) return 'Not saved · retrying…'
  if (w.saving) return 'Saving…'
  if (!w.savedAt) return ''
  return `Saved · ${formatSavedAgo(w.savedAt)}${w.invalidCount ? ` · ${fieldsToFix(w.invalidCount)}` : ''}`
}

function useDraftBanner(w: WizardHook): {
  show: boolean
  restore: () => void
  discard: () => void
} {
  const [draftDismissed, setDraftDismissed] = useState(false)
  const restore = (): void => {
    w.restoreDraft()
    setDraftDismissed(true)
  }
  const discard = (): void => {
    w.discardDraft()
    setDraftDismissed(true)
  }
  return { show: w.hasDraft && !draftDismissed, restore, discard }
}

export function CampaignForm(): React.JSX.Element {
  const w = useCampaignWizard()
  const banner = useDraftBanner(w)
  const savedLabel = savedLabelFor(w)
  const funds = launchFunds(w.state.budgetInr, useWalletAvailable())

  return (
    <StepScrollFrame step={w.step} className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div className="flex min-w-0 flex-col gap-3">
        {banner.show && (
          <DraftBanner
            invalid={w.draftInvalidCount()}
            onRestore={banner.restore}
            onDiscard={banner.discard}
          />
        )}
        <StepsBar w={w} />

        <WizardErrorsProvider errors={w.fieldErrors}>
          <StepContent w={w} />
        </WizardErrorsProvider>
        {w.step === 5 && <WizardLaunchCheck funds={funds} />}

        {w.error && <StepErrorBar message={w.error} />}

        <CampaignFormFooter
          step={w.step}
          loading={w.loading}
          launchBlocked={funds.short ? 'Not enough funds in your wallet to launch' : ''}
          saving={w.saving}
          failed={w.saveFailed}
          savedAt={w.savedAt}
          invalidCount={w.invalidCount}
          back={w.back}
          next={w.next}
          submit={w.submit}
        />
      </div>

      <aside className="hidden lg:block">
        <WizardSummary state={w.state} step={w.step} score={w.score} savedLabel={savedLabel} />
      </aside>
    </StepScrollFrame>
  )
}
