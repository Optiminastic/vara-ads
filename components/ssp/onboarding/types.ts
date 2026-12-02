import { z } from 'zod'

const optionalString = (
  max: number,
): z.ZodEffects<z.ZodOptional<z.ZodString>, string | undefined> =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform(v => (v && v.length > 0 ? v : undefined))

export const InventoryCategoryEnum = z.enum([
  'NEWS',
  'ENTERTAINMENT',
  'GAMING',
  'FINANCE',
  'TECHNOLOGY',
  'EDUCATION',
  'SPORTS',
  'LIFESTYLE',
  'SHOPPING',
  'SOCIAL',
  'TOOLS',
  'OTHER',
])

export const AdFormatEnum = z.enum(['BANNER', 'NATIVE', 'INTERSTITIAL', 'VIDEO'])

export const TrafficBucketEnum = z.enum(['UNDER_100K', '_100K_1M', '_1M_10M', 'OVER_10M'])

export const SspOnboardingStep1Schema = z.object({
  siteName: z.string().trim().min(2).max(120),
  primaryUrl: z.string().trim().url('Enter a valid URL (https://…)').max(255),
  contactEmail: z
    .string()
    .trim()
    .email()
    .max(255)
    .optional()
    .or(z.literal('').transform(() => undefined)),
  telegramHandle: optionalString(64),
  discordHandle: optionalString(64),
  inventoryCategory: InventoryCategoryEnum,
})

export const SspOnboardingStep2Schema = z.object({
  adFormats: z.array(AdFormatEnum).min(1, 'Pick at least one ad format'),
  monthlyImpressions: TrafficBucketEnum,
})

export const SspOnboardingSubmitSchema = SspOnboardingStep1Schema.merge(SspOnboardingStep2Schema)

export type SspOnboardingStep1Input = z.infer<typeof SspOnboardingStep1Schema>
export type SspOnboardingStep2Input = z.infer<typeof SspOnboardingStep2Schema>
export type SspOnboardingSubmitInput = z.infer<typeof SspOnboardingSubmitSchema>

export type InventoryCategory = z.infer<typeof InventoryCategoryEnum>
export type AdFormat = z.infer<typeof AdFormatEnum>
export type TrafficBucket = z.infer<typeof TrafficBucketEnum>

export const INVENTORY_CATEGORY_LABELS: Record<InventoryCategory, string> = {
  NEWS: 'News & media',
  ENTERTAINMENT: 'Entertainment',
  GAMING: 'Gaming',
  FINANCE: 'Finance',
  TECHNOLOGY: 'Technology',
  EDUCATION: 'Education',
  SPORTS: 'Sports',
  LIFESTYLE: 'Lifestyle',
  SHOPPING: 'Shopping',
  SOCIAL: 'Social & community',
  TOOLS: 'Tools & utilities',
  OTHER: 'Other',
}

export const AD_FORMAT_LABELS: Record<AdFormat, string> = {
  BANNER: 'Banner',
  NATIVE: 'Native',
  INTERSTITIAL: 'Interstitial',
  VIDEO: 'Video',
}

export const TRAFFIC_BUCKET_LABELS: Record<TrafficBucket, string> = {
  UNDER_100K: 'Under 100k / mo',
  _100K_1M: '100k – 1M / mo',
  _1M_10M: '1M – 10M / mo',
  OVER_10M: '10M+ / mo',
}
