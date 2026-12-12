'use client'

import { useEffect, useRef, useState } from 'react'

import { useInitialDraft } from '@/hooks/useInitialDraft'
import type { WizardNav } from '@/hooks/useWizardSteps'
import { CampaignDraftSaver, type SaveStatus } from '@/lib/campaignDraftSaver'

export interface AutosaveState<T> extends SaveStatus {
  /** Fields that were invalid in the last saved draft (audit #31). */
  invalidCount: number
  /** A saved draft was found on the server when the wizard opened. */
  hasDraft: boolean
  load: () => T | null
  /** The invalid fields recorded with the saved draft, so they can be highlighted on restore. */
  loadInvalid: () => string[]
  /** Step and furthest step when the draft was saved, if recorded (audit #35). */
  loadNav: () => WizardNav | null
  clear: () => void
}

interface AutosaveOptions<T> {
  state: T
  dirty: boolean
  invalidOf: (state: T) => string[]
  nav: WizardNav
}

/** Sends any waiting save when the tab closes or the wizard unmounts. */
function useFlushOnLeave(saver: CampaignDraftSaver): void {
  useEffect(() => {
    const flush = (): void => saver.flush()
    window.addEventListener('pagehide', flush)
    return (): void => {
      window.removeEventListener('pagehide', flush)
      saver.flush()
    }
  }, [saver])
}

/**
 * Saves the wizard to the advertiser's account as you type (audit #34), so the draft
 * follows them to any device. Invalid values are kept (never silently dropped) but
 * recorded as invalid, so the draft says what needs fixing.
 */
export function useWizardAutosave<T>({
  state,
  dirty,
  invalidOf,
  nav,
}: AutosaveOptions<T>): AutosaveState<T> {
  const [status, setStatus] = useState<SaveStatus>({ savedAt: null, saving: false, failed: false })
  const [saver] = useState(() => new CampaignDraftSaver(p => setStatus(s => ({ ...s, ...p }))))
  const [invalidCount, setInvalidCount] = useState(0)
  const initial = useInitialDraft<T>()
  const check = useRef(invalidOf)
  check.current = invalidOf
  const { step, furthest } = nav

  useEffect(() => {
    if (!dirty) return
    const invalid = check.current(state)
    setInvalidCount(invalid.length)
    saver.schedule({ state, invalid, nav: { step, furthest } })
  }, [state, dirty, step, furthest, saver])

  useFlushOnLeave(saver)

  const { draft } = initial
  return {
    ...status,
    invalidCount,
    hasDraft: draft !== null,
    load: () => draft?.state ?? null,
    loadInvalid: () => draft?.invalid ?? [],
    loadNav: () => draft?.nav ?? null,
    clear: () => {
      saver.discard()
      initial.forget()
      setInvalidCount(0)
    },
  }
}

export function formatSavedAgo(savedAt: number | null): string {
  if (!savedAt) return ''
  const diff = Math.max(0, Date.now() - savedAt)
  if (diff < 4000) return 'just now'
  if (diff < 60_000) return `${Math.round(diff / 1000)}s ago`
  if (diff < 3_600_000) return `${Math.round(diff / 60_000)}m ago`
  return new Date(savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}
