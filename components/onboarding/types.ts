import { z } from 'zod'

// `businessType` is stored as a plain string on `advertiser` (not a Prisma
// enum), so the allowed values live here and are validated client-side.
export const BUSINESS_TYPES = [
  'ECOMMERCE',
  'FINANCE',
  'EDUCATION',
  'TECHNOLOGY',
  'GAMING',
  'ENTERTAINMENT',
  'TRAVEL',
  'HEALTH',
  'REAL_ESTATE',
  'AUTOMOTIVE',
  'FOOD',
  'AGENCY',
  'OTHER',
] as const
export type BusinessType = (typeof BUSINESS_TYPES)[number]

export const BUSINESS_TYPE_LABELS: Record<BusinessType, string> = {
  ECOMMERCE: 'E-commerce',
  FINANCE: 'Finance',
  EDUCATION: 'Education',
  TECHNOLOGY: 'Technology',
  GAMING: 'Gaming',
  ENTERTAINMENT: 'Entertainment',
  TRAVEL: 'Travel',
  HEALTH: 'Health',
  REAL_ESTATE: 'Real estate',
  AUTOMOTIVE: 'Automotive',
  FOOD: 'Food',
  AGENCY: 'Agency',
  OTHER: 'Other',
}

function isBusinessType(v: string): v is BusinessType {
  return (BUSINESS_TYPES as readonly string[]).includes(v)
}

export function businessTypeLabel(v: string | null): string {
  if (!v) return '—'
  return isBusinessType(v) ? BUSINESS_TYPE_LABELS[v] : v
}

const optionalString = (max: number): z.ZodType<string | undefined, z.ZodTypeDef, string | undefined> =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform(v => (v && v.length > 0 ? v : undefined))

export const BusinessTypeEnum = z.enum(BUSINESS_TYPES)

export const OnboardingSchema = z.object({
  projectName: z.string().trim().min(2).max(120),
  websiteUrl: z
    .string()
    .trim()
    .url('Enter a valid URL (https://…)')
    .max(255)
    .optional()
    .or(z.literal('').transform(() => undefined)),
  contactEmail: z
    .string()
    .trim()
    .email()
    .max(255)
    .optional()
    .or(z.literal('').transform(() => undefined)),
  telegramHandle: optionalString(64),
  discordHandle: optionalString(64),
  businessType: BusinessTypeEnum,
})

export type OnboardingInput = z.infer<typeof OnboardingSchema>
