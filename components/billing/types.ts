import { z } from 'zod'

const GSTIN_SHAPE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/

const text = (label: string, min: number, max: number): z.ZodString =>
  z
    .string()
    .trim()
    .min(min, `${label}: use ${min}–${max} characters`)
    .max(max, `${label}: use ${min}–${max} characters`)

/** The billing-details form (audit #40). The server also checks the GSTIN's check character. */
export const BillingFormSchema = z.object({
  legalName: text('Legal name', 2, 120),
  gstin: z
    .string()
    .trim()
    .transform(v => v.toUpperCase().replace(/\s+/g, ''))
    .refine(
      v => v === '' || GSTIN_SHAPE.test(v),
      'A GSTIN has 15 characters, like 27AAPFU0939F1ZV',
    ),
  addressLine1: text('Address', 3, 200),
  addressLine2: z.string().trim().max(200, 'Address line 2: up to 200 characters'),
  city: text('City', 2, 80),
  state: text('State', 2, 80),
  postalCode: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/, 'PIN code: 6 digits'),
})
export type BillingForm = z.input<typeof BillingFormSchema>
export type BillingFormValues = z.output<typeof BillingFormSchema>

export interface BillingProfileInfo {
  legalName: string
  gstin: string | null
  addressLine1: string
  addressLine2: string | null
  city: string
  state: string
  postalCode: string
  country: string
}

export const BillingDocumentSchema = z.object({
  id: z.string(),
  kind: z.enum(['RECEIPT', 'REFUND']),
  number: z.string(),
  amountMicros: z.string(),
  paidAt: z.string(),
  reference: z.string().nullable(),
})
export type BillingDocumentRow = z.infer<typeof BillingDocumentSchema>
