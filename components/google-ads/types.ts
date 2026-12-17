import { z } from 'zod'

export const GoogleAdsAccountSchema = z.object({
  id: z.string(),
  customerId: z.string(),
  name: z.string(),
  currencyCode: z.string(),
  isTestAccount: z.boolean(),
  viaManager: z.boolean(),
  importEnabled: z.boolean(),
  lastSyncedAt: z.string().nullable(),
  lastSyncError: z.string().nullable(),
  campaignCount: z.number(),
})

export type GoogleAdsAccountRow = z.infer<typeof GoogleAdsAccountSchema>

export const GoogleAdsStatusSchema = z.object({
  configured: z.boolean(),
  connection: z
    .object({
      googleEmail: z.string().nullable(),
      status: z.enum(['ACTIVE', 'NEEDS_RECONNECT']),
      lastError: z.string().nullable(),
      connectedAt: z.string(),
    })
    .nullable(),
  accounts: z.array(GoogleAdsAccountSchema),
})

export type GoogleAdsStatus = z.infer<typeof GoogleAdsStatusSchema>

export const ImportResultSchema = z.object({
  campaigns: z.number(),
  adGroups: z.number(),
  ads: z.number(),
  assets: z.number(),
})

export type ImportResult = z.infer<typeof ImportResultSchema>

/** What came back from Google's consent screen (?googleAds=…). */
export type ConnectResult = 'connected' | 'denied' | 'expired' | 'missing-scope' | 'error'
