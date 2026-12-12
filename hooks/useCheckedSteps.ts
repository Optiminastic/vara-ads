'use client'

import { useState } from 'react'

import type { WizardState } from '@/hooks/useCampaignWizard'
import { useWizardFieldErrors } from '@/hooks/useWizardFieldErrors'
import { useWizardSteps } from '@/hooks/useWizardSteps'
import { validateStep } from '@/lib/campaignWizard'

/** Steps report only "blocked or not"; the bar text is then computed live from the errors. */
function stepErrorSetter(
  setBlocked: (blocked: boolean) => void,
  setError: (error: string) => void,
): (error: string) => void {
  return error => {
    setBlocked(error !== '')
    setError('')
  }
}

interface CheckedSteps {
  fields: ReturnType<typeof useWizardFieldErrors>
  steps: ReturnType<typeof useWizardSteps>
  /** Next was pressed on a step that still has errors. */
  blocked: boolean
}

/** Step navigation where Next checks the step and reveals its inline errors (audit #30). */
export function useCheckedSteps(state: WizardState, setError: (e: string) => void): CheckedSteps {
  const [blocked, setBlocked] = useState(false)
  const fields = useWizardFieldErrors(state)
  const validate = (n: number): string => (fields.attempt(n), validateStep(n, state))
  const steps = useWizardSteps({
    maxStep: 5,
    validate,
    setError: stepErrorSetter(setBlocked, setError),
  })
  return { fields, steps, blocked }
}
