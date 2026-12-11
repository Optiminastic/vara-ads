'use client'

import { useState } from 'react'

import { CreativePickerCard } from '@/components/creatives/CreativePickerCard'
import { Button } from '@/components/ui/button'
import { type WizardHook, useCampaignWizard } from '@/hooks/useCampaignWizard'
import { useWalletAvailable } from '@/hooks/useWalletAvailable'
import { formatSavedAgo } from '@/hooks/useWizardAutosave'
import { launchFunds } from '@/lib/launchFunds'

import { CampaignFormFooter } from './CampaignFormFooter'
import { CampaignFormSteps } from './CampaignFormSteps'
import { WizardLaunchCheck } from './WizardLaunchCheck'
import { WizardReview } from './WizardReview'
import { WizardStepAds } from './WizardStepAds'
import { WizardStepBudget } from './WizardStepBudget'
import { WizardStepCampaign } from './WizardStepCampaign'
import { WizardStepTargeting } from './WizardStepTargeting'
import { WizardSummary } from './WizardSummary'

interface BannerProps {
  onRestore: () => void
  onDiscard: () => void
}

function DraftBanner({ onRestore, onDiscard }: BannerProps): React.JSX.Element {
  return (
    <div className="flex items-center justify-between gap-2 rounded-md border border-[rgba(55,50,47,0.15)] bg-[#F0ECE6]/70 px-3 py-2 text-[11px]">
      <span className="text-[#37322F]">
        <span className="font-semibold">Unfinished draft found.</span>{' '}
        <span className="text-muted-foreground">Pick up where you left off?</span>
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

function savedLabelFor(saving: boolean, savedAt: number | null): string {
  if (saving) return 'Saving…'
  return savedAt ? `Saved · ${formatSavedAgo(savedAt)}` : ''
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
  const savedLabel = savedLabelFor(w.saving, w.savedAt)
  const funds = launchFunds(w.state.budgetInr, useWalletAvailable())

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div className="flex min-w-0 flex-col gap-3">
        {banner.show && <DraftBanner onRestore={banner.restore} onDiscard={banner.discard} />}
        <div className="rounded-xl border border-[rgba(55,50,47,0.12)] bg-white/60 shadow-[0_1px_0_rgba(255,255,255,0.6)]">
          <CampaignFormSteps current={w.step} furthest={w.furthestStep} goTo={w.goTo} />
        </div>

        <StepContent w={w} />
        {w.step === 5 && <WizardLaunchCheck funds={funds} />}

        {w.error && (
          <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {w.error}
          </div>
        )}

        <CampaignFormFooter
          step={w.step}
          loading={w.loading}
          launchBlocked={funds.short ? 'Not enough funds in your wallet to launch' : ''}
          saving={w.saving}
          savedAt={w.savedAt}
          back={w.back}
          next={w.next}
          submit={w.submit}
        />
      </div>

      <aside className="hidden lg:block">
        <WizardSummary state={w.state} step={w.step} score={w.score} savedLabel={savedLabel} />
      </aside>
    </div>
  )
}
