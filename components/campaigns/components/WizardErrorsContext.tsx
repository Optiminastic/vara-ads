'use client'

import { createContext, useContext } from 'react'

import type { FieldErrors } from '@/lib/wizardFieldErrors'

const WizardErrors = createContext<FieldErrors>({})

interface Props {
  errors: FieldErrors
  children: React.ReactNode
}

/** Makes the wizard's inline errors available to every step without passing props down. */
export function WizardErrorsProvider({ errors, children }: Props): React.JSX.Element {
  return <WizardErrors.Provider value={errors}>{children}</WizardErrors.Provider>
}

/** The error to show under a field, or undefined (audit #30). */
export function useFieldError(field: string): string | undefined {
  return useContext(WizardErrors)[field]
}
