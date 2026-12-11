'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'

import type {
  BidStrategy,
  CampaignStatus,
  DeviceType,
  Objective,
  Pacing,
  PricingModel,
  Vertical,
} from '@prisma/client'

import { useCampaignWizardState, useWizardAds } from '@/hooks/useCampaignWizardState'
import { useWizardAutosave } from '@/hooks/useWizardAutosave'
import { useWizardSteps } from '@/hooks/useWizardSteps'
import { type SetupCheck, setupChecks, setupScore } from '@/lib/campaignSmart'
import { adsValid, buildPayload, geoCount, validateStep } from '@/lib/campaignWizard'
import type { CreativeDraft } from '@/lib/creativeDraft'
import { createCampaignWizard } from '@/services/campaigns'

/** One ad in the wizard: its name and click URL plus what it shows. */
export interface AdDraftForm extends CreativeDraft {
  id: string
  name: string
  clickUrl: string
}

export interface WizardState {
  name: string
  description: string
  vertical: Vertical
  objective: Objective
  status: CampaignStatus
  budgetInr: string
  dailyCapInr: string
  bidInr: string
  pricingModel: PricingModel
  bidStrategy: BidStrategy
  pacing: Pacing
  startDate: string
  endDate: string
  geos: string
  deviceTypes: DeviceType[]
  freqCap: string
  freqHours: string
  brandSafety: string
  ads: AdDraftForm[]
  /** Existing creatives (from the Creatives page) this campaign reuses. */
  creativeIds: string[]
  /** The ad group the wizard creates with the campaign. */
  adGroupName: string
  /** Saved audience for that ad group; '' = use the countries and devices below. */
  audienceId: string
}

export type LaunchChoice = 'DRAFT' | 'ACTIVE'

export interface WizardHook {
  step: number
  furthestStep: number
  state: WizardState
  error: string
  loading: boolean
  savedAt: number | null
  saving: boolean
  checks: SetupCheck[]
  score: number
  hasDraft: boolean
  update: (patch: Partial<WizardState>) => void
  next: () => void
  back: () => void
  goTo: (target: number) => void
  addAd: () => void
  removeAd: (id: string) => void
  updateAd: (id: string, patch: Partial<Omit<AdDraftForm, 'id'>>) => void
  applyObjective: (objective: Objective) => void
  restoreDraft: () => void
  discardDraft: () => void
  /** Creates the campaign as a draft or launched, as picked on the Review page. */
  submit: (status: LaunchChoice) => Promise<void>
}

function buildChecksInput(s: WizardState): Parameters<typeof setupChecks>[0] {
  return {
    name: s.name,
    description: s.description,
    budgetInr: s.budgetInr,
    bidInr: s.bidInr,
    startDate: s.startDate,
    geosLen: geoCount(s.geos),
    deviceLen: s.deviceTypes.length,
    freqCap: s.freqCap,
    adsLen: s.ads.length,
    adsValid: adsValid(s.ads),
  }
}

/** Whether a saved draft existed when the wizard mounted. */
function useHasDraftOnMount(load: () => WizardState | null): boolean {
  const [hasDraft, setHasDraft] = useState(false)
  useEffect(() => {
    setHasDraft(load() !== null)
    // run once on mount only — checking persisted draft existence
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return hasDraft
}

interface CampaignSubmitOptions {
  state: WizardState
  onCreated: () => void
  setError: (error: string) => void
}

interface CampaignSubmit {
  loading: boolean
  submit: (status: LaunchChoice) => Promise<void>
}

function useCampaignSubmit({ state, onCreated, setError }: CampaignSubmitOptions): CampaignSubmit {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const submit = async (status: LaunchChoice): Promise<void> => {
    setError('')
    setLoading(true)
    try {
      const { campaign } = await createCampaignWizard(buildPayload({ ...state, status }))
      onCreated()
      router.push(`/dashboard/campaigns/${campaign.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create campaign')
      setLoading(false)
    }
  }
  return { loading, submit }
}

export function useCampaignWizard(): WizardHook {
  const editor = useCampaignWizardState()
  const { state } = editor
  const [error, setError] = useState('')
  const autosave = useWizardAutosave<WizardState>(state, editor.dirty)
  const hasDraft = useHasDraftOnMount(autosave.load)
  const steps = useWizardSteps({ maxStep: 5, validate: n => validateStep(n, state), setError })
  const checks = useMemo(() => setupChecks(buildChecksInput(state)), [state])
  const score = useMemo(() => setupScore(checks), [checks])
  const ads = useWizardAds(state.ads, editor.update)
  const { loading, submit } = useCampaignSubmit({
    state,
    onCreated: () => autosave.clear(),
    setError,
  })

  return {
    ...steps,
    ...ads,
    state,
    error,
    loading,
    savedAt: autosave.savedAt,
    saving: autosave.saving,
    checks,
    score,
    hasDraft,
    update: editor.update,
    applyObjective: editor.applyObjective,
    restoreDraft: () => editor.restore(autosave.load()),
    discardDraft: () => autosave.clear(),
    submit,
  }
}
