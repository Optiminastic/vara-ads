'use client'

import { useState } from 'react'

interface WizardStepsOptions {
  maxStep: number
  /** Returns an error message for the given step, or '' when it is valid. */
  validate: (step: number) => string
  setError: (error: string) => void
}

export interface WizardSteps {
  step: number
  furthestStep: number
  next: () => void
  back: () => void
  goTo: (target: number) => void
  /** Reopens a restored draft on its step, with the steps it had reached unlocked (audit #35). */
  restoreTo: (nav: WizardNav) => void
}

export interface WizardNav {
  step: number
  furthest: number
}

/** Step, furthest-reached step and next/back/jump navigation for a multi-step form. */
export function useWizardSteps({ maxStep, validate, setError }: WizardStepsOptions): WizardSteps {
  const [step, setStep] = useState(1)
  const [furthestStep, setFurthestStep] = useState(1)

  const next = (): void => {
    const err = validate(step)
    if (err) {
      setError(err)
      return
    }
    setError('')
    setStep(s => {
      const ns = Math.min(s + 1, maxStep)
      setFurthestStep(f => Math.max(f, ns))
      return ns
    })
  }

  const back = (): void => {
    setError('')
    setStep(s => Math.max(s - 1, 1))
  }

  const goTo = (target: number): void => {
    if (target < 1 || target > maxStep || target > furthestStep) return
    setError('')
    setStep(target)
  }

  const restoreTo = ({ step: at, furthest }: WizardNav): void => {
    const top = Math.min(Math.max(Math.round(furthest) || 1, 1), maxStep)
    setFurthestStep(top)
    setStep(Math.min(Math.max(Math.round(at) || 1, 1), top))
    setError('')
  }

  return { step, furthestStep, next, back, goTo, restoreTo }
}
