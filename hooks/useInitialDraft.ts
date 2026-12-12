'use client'

import { useEffect, useState } from 'react'

import type { WizardNav } from '@/hooks/useWizardSteps'
import { fetchCampaignDraft } from '@/services/campaignDraft'

/** Older builds kept the draft only in this browser, shared by every account on it. */
const LEGACY_STORAGE_KEY = 'vara:campaign-wizard-draft:v2'

export interface LoadedDraft<T> {
  state: T
  invalid: string[]
  nav: WizardNav | null
}

export interface InitialDraft<T> {
  /** The server draft found when the wizard opened, if any. */
  draft: LoadedDraft<T> | null
  forget: () => void
}

function dropLegacyDraft(): void {
  try {
    window.localStorage.removeItem(LEGACY_STORAGE_KEY)
  } catch {
    // Storage blocked: nothing to remove.
  }
}

/**
 * Loads the account's saved draft once, when the wizard opens (audit #34). The old
 * browser-only draft is removed rather than moved: it isn't tied to an account, so
 * copying it could hand one person's draft to another on a shared computer.
 */
export function useInitialDraft<T>(): InitialDraft<T> {
  const [draft, setDraft] = useState<LoadedDraft<T> | null>(null)
  useEffect(() => {
    let live = true
    dropLegacyDraft()
    fetchCampaignDraft()
      .then(found => {
        if (!live || !found) return
        // The server only checks the draft is an object; restore fills missing fields.
        setDraft({ state: found.state as T, invalid: found.invalid, nav: found.nav ?? null })
      })
      .catch(() => undefined)
    return (): void => {
      live = false
    }
  }, [])
  return { draft, forget: () => setDraft(null) }
}
