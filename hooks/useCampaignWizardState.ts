'use client'

import { useState } from 'react'

import type { Objective } from '@prisma/client'
import { toast } from 'sonner'

import type { AdDraftForm, WizardState } from '@/hooks/useCampaignWizard'
import { fitToObjective } from '@/lib/campaignBidding'
import { type ObjectivePreset, getObjectivePreset } from '@/lib/campaignTemplates'
import { INITIAL_WIZARD } from '@/lib/campaignWizard'
import { EMPTY_NATIVE, emptyCreative } from '@/lib/creativeDraft'

// Fields an objective preset can fill. Picking an objective only fills the
// ones the advertiser hasn't changed themselves; their own values are kept.
const PRESET_FIELDS = [
  'pricingModel',
  'bidStrategy',
  'pacing',
  'budgetInr',
  'dailyCapInr',
  'bidInr',
  'geos',
  'deviceTypes',
  'freqCap',
  'freqHours',
  'brandSafety',
] as const satisfies readonly (keyof WizardState & keyof ObjectivePreset)[]
type PresetField = (typeof PRESET_FIELDS)[number]

function isPresetField(key: string): key is PresetField {
  return (PRESET_FIELDS as readonly string[]).includes(key)
}

function withPreset(
  s: WizardState,
  t: ObjectivePreset,
  edited: ReadonlySet<PresetField>,
): WizardState {
  const next: WizardState = { ...s, objective: t.objective }
  for (const key of PRESET_FIELDS) {
    if (edited.has(key)) continue
    // Each preset field has the same type in WizardState and ObjectivePreset.
    Object.assign(next, { [key]: key === 'deviceTypes' ? [...t.deviceTypes] : t[key] })
  }
  // Even an edited choice is replaced if it doesn't fit the new objective.
  return { ...next, ...fitToObjective(next) }
}

type AdPatch = Partial<Omit<AdDraftForm, 'id'>>

interface WizardAds {
  addAd: () => void
  removeAd: (id: string) => void
  updateAd: (id: string, patch: AdPatch) => void
}

export function useWizardAds(
  ads: AdDraftForm[],
  update: (patch: Partial<WizardState>) => void,
): WizardAds {
  const addAd = (): void => {
    if (ads.length >= 3) return
    const id = Math.random().toString(36).slice(2)
    const newAd: AdDraftForm = {
      ...emptyCreative(),
      id,
      name: `Ad ${ads.length + 1}`,
      clickUrl: '',
    }
    update({ ads: [...ads, newAd] })
  }

  const removeAd = (id: string): void => update({ ads: ads.filter(a => a.id !== id) })

  const updateAd = (id: string, patch: AdPatch): void =>
    update({ ads: ads.map(a => (a.id === id ? { ...a, ...patch } : a)) })

  return { addAd, removeAd, updateAd }
}

export interface CampaignWizardState {
  state: WizardState
  dirty: boolean
  update: (patch: Partial<WizardState>) => void
  applyObjective: (objective: Objective) => void
  /** Restores a saved draft; does nothing when there is none. */
  restore: (draft: WizardState | null) => void
}

/** The wizard's form values, whether they were edited, and the ways to change them. */
export function useCampaignWizardState(): CampaignWizardState {
  const [state, setState] = useState<WizardState>(INITIAL_WIZARD)
  const [dirty, setDirty] = useState(false)
  const [edited, setEdited] = useState<ReadonlySet<PresetField>>(new Set())

  const update = (patch: Partial<WizardState>): void => {
    setDirty(true)
    setState(s => ({ ...s, ...patch }))
    const keys = Object.keys(patch).filter(isPresetField)
    if (keys.length > 0) setEdited(prev => new Set([...prev, ...keys]))
  }

  const applyObjective = (objective: Objective): void => {
    const t = getObjectivePreset(objective)
    if (!t) return
    setDirty(true)
    setState(s => withPreset(s, t, edited))
    if (edited.size > 0) {
      toast.info(`${t.label} defaults filled in`, {
        description: `Your own changes to ${edited.size} setting${edited.size === 1 ? '' : 's'} were kept.`,
      })
    }
  }

  const restore = (draft: WizardState | null): void => {
    if (!draft) return
    setDirty(true)
    // Drafts saved before a field existed fall back to its default.
    const ads = (draft.ads ?? []).map(a => ({
      ...emptyCreative(a.format),
      ...a,
      native: { ...EMPTY_NATIVE, ...a.native },
    }))
    setState({ ...INITIAL_WIZARD, ...draft, ads })
    // A restored draft holds the advertiser's own values: never overwrite them.
    setEdited(new Set(PRESET_FIELDS))
  }

  return { state, dirty, update, applyObjective, restore }
}
