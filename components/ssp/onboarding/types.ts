import { z } from 'zod'

/** Bump together with the backend `PUBLISHER_TERMS_VERSION` when the terms text changes. */
export const PUBLISHER_TERMS_VERSION = '2026-12-07'

/** Countries publishers can be paid in today (INR payouts only). */
export const PAYOUT_COUNTRIES = [{ code: 'IN', label: 'India' }] as const
export type PayoutCountry = (typeof PAYOUT_COUNTRIES)[number]['code']

export const WEBSITE_ERROR = 'Enter your website, e.g. example.com'

/** `example.com`, `https://blog.example.in/x`. The server re-checks it. */
export function isSiteLike(value: string): boolean {
  return /^(https?:\/\/)?[^\s/.]+(\.[^\s/.]+)+(\/\S*)?$/i.test(value.trim())
}

// Body of POST /api/ssp/onboarding.
export const GetStartedSchema = z
  .object({
    website: z.string().trim().max(255),
    noSiteYet: z.boolean(),
    wantsSuggestions: z.boolean({
      required_error: 'Choose an option',
      invalid_type_error: 'Choose an option',
    }),
    paymentCountry: z.enum(['IN']),
    acceptTerms: z.literal(true, { errorMap: () => ({ message: 'Accept the terms to continue' }) }),
    termsVersion: z.literal(PUBLISHER_TERMS_VERSION),
  })
  .refine(v => v.noSiteYet || isSiteLike(v.website), { path: ['website'], message: WEBSITE_ERROR })

export type GetStartedInput = z.infer<typeof GetStartedSchema>

/** Form state before validation: the suggestions choice starts unanswered. */
export interface GetStartedDraft {
  website: string
  noSiteYet: boolean
  wantsSuggestions: boolean | null
  paymentCountry: PayoutCountry
  acceptTerms: boolean
}

export type GetStartedField = 'website' | 'wantsSuggestions' | 'paymentCountry' | 'acceptTerms'
export type GetStartedErrors = Partial<Record<GetStartedField, string>>
