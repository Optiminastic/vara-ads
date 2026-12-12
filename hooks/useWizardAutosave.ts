'use client'

import { useEffect, useRef, useState } from 'react'

import type { WizardNav } from '@/hooks/useWizardSteps'

const STORAGE_KEY = 'vara:campaign-wizard-draft:v2'
const SAVE_DEBOUNCE_MS = 600

export interface AutosaveState<T> {
  savedAt: number | null
  saving: boolean
  /** Fields that were invalid in the last saved draft (audit #31). */
  invalidCount: number
  load: () => T | null
  /** The invalid fields recorded with the saved draft, so they can be highlighted on restore. */
  loadInvalid: () => string[]
  /** Step and furthest step when the draft was saved, if recorded (audit #35). */
  loadNav: () => WizardNav | null
  clear: () => void
}

interface StoredDraft<T> {
  state: T
  savedAt: number
  invalid?: string[]
  nav?: WizardNav
}

function readDraft<T>(): StoredDraft<T> | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredDraft<T>
    return parsed.state ? parsed : null
  } catch {
    return null
  }
}

function writeDraft<T>(draft: Omit<StoredDraft<T>, 'savedAt'>): number {
  const savedAt = Date.now()
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...draft, savedAt }))
  }
  return savedAt
}

interface AutosaveOptions<T> {
  state: T
  dirty: boolean
  invalidOf: (state: T) => string[]
  nav: WizardNav
}

/**
 * Saves the wizard to this browser as you type. Invalid values are kept (never
 * silently dropped) but recorded as invalid, so the draft says what needs fixing.
 */
export function useWizardAutosave<T>({
  state,
  dirty,
  invalidOf,
  nav,
}: AutosaveOptions<T>): AutosaveState<T> {
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [invalidCount, setInvalidCount] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const { step: navStep, furthest: navFurthest } = nav
  const check = useRef(invalidOf)
  check.current = invalidOf

  useEffect(() => {
    if (!dirty) return
    setSaving(true)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      const invalid = check.current(state)
      setSavedAt(writeDraft({ state, invalid, nav: { step: navStep, furthest: navFurthest } }))
      setInvalidCount(invalid.length)
      setSaving(false)
    }, SAVE_DEBOUNCE_MS)
    return (): void => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [state, dirty, navStep, navFurthest])

  const clear = (): void => {
    if (typeof window !== 'undefined') window.localStorage.removeItem(STORAGE_KEY)
    setSavedAt(null)
    setInvalidCount(0)
  }
  return { savedAt, saving, invalidCount, ...draftReaders<T>(), clear }
}

/** Readers of the saved draft; older drafts without `invalid` or `nav` still load. */
function draftReaders<T>(): Pick<AutosaveState<T>, 'load' | 'loadInvalid' | 'loadNav'> {
  return {
    load: () => readDraft<T>()?.state ?? null,
    loadInvalid: () => readDraft<T>()?.invalid ?? [],
    loadNav: () => readDraft<T>()?.nav ?? null,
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
