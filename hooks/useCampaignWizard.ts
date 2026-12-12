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
import { useCheckedSteps } from '@/hooks/useCheckedSteps'
import { type AutosaveState, useWizardAutosave } from '@/hooks/useWizardAutosave'
import type { WizardNav } from '@/hooks/useWizardSteps'
import { buildPayload, validateStep } from '@/lib/campaignWizard'
import type { CreativeDraft } from '@/lib/creativeDraft'
import { type SetupProgress, setupProgress } from '@/lib/setupProgress'
import { type FieldErrors, wizardFieldErrors } from '@/lib/wizardFieldErrors'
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
  /** Inline errors per field (audit #30). */
  fieldErrors: FieldErrors
  loading: boolean
  savedAt: number | null
  saving: boolean
  /** Completed required steps for the setup ring (audit #32). */
  score: SetupProgress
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
  /** Fields marked invalid in the saved draft (audit #31). */
  draftInvalidCount: () => number
  /** Fields invalid in the last autosave. */
  invalidCount: number
  discardDraft: () => void
  /** Creates the campaign as a draft or launched, as picked on the Review page. */
  submit: (status: LaunchChoice) => Promise<void>
}

/** The inline-error keys an ad edit touches. */
function adFieldsOf(id: string, patch: Partial<Omit<AdDraftForm, 'id'>>): string[] {
  const keys = Object.keys(patch)
  const out = keys.includes('clickUrl') ? [`ad:${id}:click`] : []
  return keys.some(k => k !== 'clickUrl' && k !== 'name') ? [...out, `ad:${id}:content`] : out
}

/** Keys of the fields that are invalid now; stored with each autosave (audit #31). */
function invalidFields(s: WizardState): string[] {
  return Object.keys(wizardFieldErrors(s))
}

type DraftActions = Pick<
  WizardHook,
  'restoreDraft' | 'discardDraft' | 'draftInvalidCount' | 'invalidCount'
>

/** Restore highlights the fields the draft recorded as invalid (audit #31). */
interface DraftActionOptions {
  autosave: AutosaveState<WizardState>
  restore: (draft: WizardState | null) => void
  touch: (fields: string[]) => void
  restoreTo: (nav: WizardNav) => void
}

/** Restore reopens on the saved step and highlights the invalid fields (audits #31, #35). */
function draftActions({ autosave, restore, touch, restoreTo }: DraftActionOptions): DraftActions {
  return {
    restoreDraft: () => {
      const draft = autosave.load()
      if (!draft) return
      restore(draft)
      touch(autosave.loadInvalid())
      restoreTo(autosave.loadNav() ?? { step: 1, furthest: 1 })
    },
    discardDraft: () => autosave.clear(),
    draftInvalidCount: () => autosave.loadInvalid().length,
    invalidCount: autosave.invalidCount,
  }
}

type AdPatch = Partial<Omit<AdDraftForm, 'id'>>

/** Edits that also mark the changed fields as touched, so their errors show as you type. */
function trackedEditors(
  touch: (fields: string[]) => void,
  update: (patch: Partial<WizardState>) => void,
  updateAd: (id: string, patch: AdPatch) => void,
): Pick<WizardHook, 'update' | 'updateAd'> {
  return {
    update: patch => {
      touch(Object.keys(patch))
      update(patch)
    },
    updateAd: (id, patch) => {
      touch(adFieldsOf(id, patch))
      updateAd(id, patch)
    },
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
  const { fields, steps, blocked } = useCheckedSteps(state, setError)
  const nav = { step: steps.step, furthest: steps.furthestStep }
  const autosave = useWizardAutosave({ state, dirty: editor.dirty, invalidOf: invalidFields, nav })
  const hasDraft = useHasDraftOnMount(autosave.load)
  const score = useMemo(() => setupProgress(state, steps.furthestStep), [state, steps.furthestStep])
  const ads = useWizardAds(state.ads, editor.update)
  const { loading, submit } = useCampaignSubmit({
    state,
    onCreated: () => autosave.clear(),
    setError,
  })

  return {
    ...steps,
    ...ads,
    ...trackedEditors(fields.touch, editor.update, ads.updateAd),
    state,
    // A blocked step's bar follows the live errors; server errors show as sent.
    error: error || (blocked ? validateStep(steps.step, state) : ''),
    fieldErrors: fields.shown,
    loading,
    savedAt: autosave.savedAt,
    saving: autosave.saving,
    score,
    // Editing without restoring overwrites the old draft, so stop offering it (audit #35).
    hasDraft: hasDraft && !editor.dirty,
    applyObjective: editor.applyObjective,
    ...draftActions({
      autosave,
      restore: editor.restore,
      touch: fields.touch,
      restoreTo: steps.restoreTo,
    }),
    submit,
  }
}
