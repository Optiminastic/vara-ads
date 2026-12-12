'use client'

import { useMemo, useState } from 'react'

import type { WizardState } from '@/hooks/useCampaignWizard'
import { type FieldErrors, stepOfField, wizardFieldErrors } from '@/lib/wizardFieldErrors'

interface WizardFieldErrors {
  /** Errors to show: fields the user has edited, plus every field of a step they tried to leave. */
  shown: FieldErrors
  touch: (fields: string[]) => void
  attempt: (step: number) => void
}

/** Inline, per-field wizard errors that appear as you type (audit #30). */
export function useWizardFieldErrors(state: WizardState): WizardFieldErrors {
  const [touched, setTouched] = useState<ReadonlySet<string>>(new Set())
  const [attempted, setAttempted] = useState<ReadonlySet<number>>(new Set())
  const all = useMemo(() => wizardFieldErrors(state), [state])

  const shown = useMemo(() => {
    const out: FieldErrors = {}
    for (const [field, msg] of Object.entries(all)) {
      if (touched.has(field) || attempted.has(stepOfField(field))) out[field] = msg
    }
    return out
  }, [all, touched, attempted])

  const touch = (fields: string[]): void => {
    if (fields.every(f => touched.has(f))) return
    setTouched(prev => new Set([...prev, ...fields]))
  }
  const attempt = (step: number): void => {
    if (!attempted.has(step)) setAttempted(prev => new Set([...prev, step]))
  }
  return { shown, touch, attempt }
}
