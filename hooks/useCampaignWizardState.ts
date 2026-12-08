'use client'

import { useState } from 'react'

import type { Objective } from '@prisma/client'

import type { AdDraftForm, WizardState } from '@/hooks/useCampaignWizard'
import { type ObjectivePreset, getObjectivePreset } from '@/lib/campaignTemplates'
import { INITIAL_WIZARD } from '@/lib/campaignWizard'

function withPreset(s: WizardState, t: ObjectivePreset): WizardState {
  return {
    ...s,
    objective: t.objective,
    pricingModel: t.pricingModel,
    bidStrategy: t.bidStrategy,
    pacing: t.pacing,
    budgetInr: t.budgetInr,
    dailyCapInr: t.dailyCapInr,
    bidInr: t.bidInr,
    geos: t.geos,
    deviceTypes: [...t.deviceTypes],
    freqCap: t.freqCap,
    freqHours: t.freqHours,
    brandSafety: t.brandSafety,
  }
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
      id,
      name: `Ad ${ads.length + 1}`,
      format: 'BANNER',
      clickUrl: '',
      assetUrl: '',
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

  const update = (patch: Partial<WizardState>): void => {
    setDirty(true)
    setState(s => ({ ...s, ...patch }))
  }

  const applyObjective = (objective: Objective): void => {
    const t = getObjectivePreset(objective)
    if (!t) return
    setDirty(true)
    setState(s => withPreset(s, t))
  }

  const restore = (draft: WizardState | null): void => {
    if (!draft) return
    setDirty(true)
    // Drafts saved before a field existed fall back to its default.
    setState({ ...INITIAL_WIZARD, ...draft })
  }

  return { state, dirty, update, applyObjective, restore }
}
