'use client'

import { useEffect, useRef, useState } from 'react'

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
  clear: () => void
}

interface StoredDraft<T> {
  state: T
  savedAt: number
  invalid?: string[]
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

function writeDraft<T>(state: T, invalid: string[]): number {
  const savedAt = Date.now()
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ state, savedAt, invalid }))
  }
  return savedAt
}

/**
 * Saves the wizard to this browser as you type. Invalid values are kept (never
 * silently dropped) but recorded as invalid, so the draft says what needs fixing.
 */
export function useWizardAutosave<T>(
  state: T,
  dirty: boolean,
  invalidOf: (state: T) => string[],
): AutosaveState<T> {
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [invalidCount, setInvalidCount] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const check = useRef(invalidOf)
  check.current = invalidOf

  useEffect(() => {
    if (!dirty) return
    setSaving(true)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      const invalid = check.current(state)
      setSavedAt(writeDraft(state, invalid))
      setInvalidCount(invalid.length)
      setSaving(false)
    }, SAVE_DEBOUNCE_MS)
    return (): void => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [state, dirty])

  return {
    savedAt,
    saving,
    invalidCount,
    load: (): T | null => readDraft<T>()?.state ?? null,
    loadInvalid: (): string[] => readDraft<T>()?.invalid ?? [],
    clear: (): void => {
      if (typeof window !== 'undefined') window.localStorage.removeItem(STORAGE_KEY)
      setSavedAt(null)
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
