import { z } from 'zod'

/** Must match the backend `INDIAN_STATES`. */
export const INDIAN_STATES = [
  'Andaman and Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
] as const

export const ACCOUNT_TYPES = [
  { value: 'INDIVIDUAL', label: 'Individual', hint: 'You get paid in your own name' },
  {
    value: 'ORGANIZATION',
    label: 'Organization',
    hint: 'A company, firm or other business gets paid',
  },
] as const
export type AccountType = (typeof ACCOUNT_TYPES)[number]['value']

const optionalText = (max: number): z.ZodType<string> => z.string().trim().max(max)

export const PaymentProfileSchema = z.object({
  accountType: z.enum(['INDIVIDUAL', 'ORGANIZATION'], {
    errorMap: () => ({ message: 'Choose an account type' }),
  }),
  name: z.string().trim().min(1, 'Enter the name for payments').max(120),
  addressLine1: z.string().trim().min(1, 'Enter your address').max(120),
  addressLine2: optionalText(120),
  city: z.string().trim().min(1, 'Enter your city').max(80),
  postalCode: z
    .string()
    .trim()
    .regex(/^[1-9]\d{5}$/, 'Enter a valid 6-digit PIN code'),
  state: z.enum(INDIAN_STATES, { errorMap: () => ({ message: 'Choose your state' }) }),
  phone: optionalText(20).refine(
    v => v === '' || /^(\+?91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}$/.test(v),
    'Enter a valid 10-digit mobile number',
  ),
})
export type PaymentProfile = z.infer<typeof PaymentProfileSchema>

/** Form state: everything is a string until it's validated. */
export interface PaymentProfileDraft {
  accountType: AccountType | ''
  name: string
  addressLine1: string
  addressLine2: string
  city: string
  postalCode: string
  state: string
  phone: string
}
export type PaymentProfileField = keyof PaymentProfileDraft
export type PaymentProfileErrors = Partial<Record<PaymentProfileField, string>>

/** Saved profile as the API returns it (optional fields may be null). */
export const SavedPaymentProfileSchema = z.object({
  accountType: z.enum(['INDIVIDUAL', 'ORGANIZATION']),
  name: z.string(),
  addressLine1: z.string(),
  addressLine2: z.string().nullable(),
  city: z.string(),
  postalCode: z.string(),
  state: z.string(),
  phone: z.string().nullable(),
})
export type SavedPaymentProfile = z.infer<typeof SavedPaymentProfileSchema>

export const EMPTY_PROFILE: PaymentProfileDraft = {
  accountType: '',
  name: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  postalCode: '',
  state: '',
  phone: '',
}

export function toDraft(p: SavedPaymentProfile | null): PaymentProfileDraft {
  if (!p) return EMPTY_PROFILE
  return { ...p, addressLine2: p.addressLine2 ?? '', phone: p.phone ?? '' }
}
