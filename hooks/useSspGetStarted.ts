'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import {
  type GetStartedDraft,
  type GetStartedErrors,
  type GetStartedField,
  GetStartedSchema,
  PUBLISHER_TERMS_VERSION,
  WEBSITE_ERROR,
  isSiteLike,
} from '@/components/ssp/onboarding/types'
import { submitSspOnboarding } from '@/services/ssp'

const INITIAL: GetStartedDraft = {
  website: '',
  noSiteYet: false,
  wantsSuggestions: null,
  paymentCountry: 'IN',
  acceptTerms: false,
}

export interface SspGetStarted {
  draft: GetStartedDraft
  errors: GetStartedErrors
  serverError: string
  submitting: boolean
  update: (patch: Partial<GetStartedDraft>) => void
  submit: () => Promise<void>
}

function toErrors(issues: { path: (string | number)[]; message: string }[]): GetStartedErrors {
  const out: GetStartedErrors = {}
  for (const issue of issues) {
    const key = issue.path[0] as GetStartedField
    out[key] ??= issue.message
  }
  return out
}

/** State, validation and submit of the publisher "Let's get you started" form. */
export function useSspGetStarted(): SspGetStarted {
  const router = useRouter()
  const [draft, setDraft] = useState<GetStartedDraft>(INITIAL)
  const [errors, setErrors] = useState<GetStartedErrors>({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const update = (patch: Partial<GetStartedDraft>): void => {
    setDraft(d => ({ ...d, ...patch }))
    const cleared = Object.keys(patch) as GetStartedField[]
    setErrors(e =>
      Object.fromEntries(
        Object.entries(e).filter(([k]) => !cleared.includes(k as GetStartedField)),
      ),
    )
  }

  const submit = async (): Promise<void> => {
    const parsed = GetStartedSchema.safeParse({ ...draft, termsVersion: PUBLISHER_TERMS_VERSION })
    if (!parsed.success) {
      // zod skips the website refinement while other fields fail; show it too.
      const siteMissing = !draft.noSiteYet && !isSiteLike(draft.website)
      return setErrors({
        ...toErrors(parsed.error.issues),
        ...(siteMissing ? { website: WEBSITE_ERROR } : {}),
      })
    }
    setErrors({})
    setServerError('')
    setSubmitting(true)
    try {
      const { website, noSiteYet, ...rest } = parsed.data
      await submitSspOnboarding({ ...rest, noSiteYet, website: noSiteYet ? undefined : website })
      router.replace('/dashboard')
      router.refresh()
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Couldn't save. Please try again.")
      setSubmitting(false)
    }
  }

  return { draft, errors, serverError, submitting, update, submit }
}
