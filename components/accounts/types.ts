import { z } from 'zod'

export const AdvertisingAccountSchema = z.object({
  id: z.string(),
  projectName: z.string(),
  websiteUrl: z.string().nullable(),
  role: z.string(),
  status: z.string(),
  createdAt: z.string(),
  isActive: z.boolean(),
  isDefault: z.boolean(),
})
export type AdvertisingAccount = z.infer<typeof AdvertisingAccountSchema>

export const AdvertisingAccountListSchema = z.object({
  advertisers: z.array(AdvertisingAccountSchema),
  activeAdvertiserId: z.string().nullable(),
  defaultAdvertiserId: z.string().nullable(),
})
export type AdvertisingAccountList = z.infer<typeof AdvertisingAccountListSchema>

export const NewAccountSchema = z.object({
  projectName: z.string().trim().min(1, 'Enter a name').max(80, 'At most 80 characters'),
  websiteUrl: z
    .string()
    .trim()
    .max(300)
    .refine(v => v === '' || /^https?:\/\//.test(v), 'Start with https:// or http://'),
})
export type NewAccountInput = z.infer<typeof NewAccountSchema>

export const CreatedAccountSchema = z.object({ advertiser: z.object({ id: z.string() }) })

/** Query keys that hold user-level data and survive an account switch. */
export const USER_LEVEL_QUERY_KEYS = ['wallet', 'wallet-transactions', 'advertising-accounts']
