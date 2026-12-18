import { z } from 'zod'

export const MetaAdsAccountSchema = z.object({
  id: z.string(),
  accountId: z.string(),
  name: z.string(),
  currencyCode: z.string(),
  accountStatus: z.string(),
  businessName: z.string().nullable(),
  importEnabled: z.boolean(),
  lastSyncedAt: z.string().nullable(),
  lastSyncError: z.string().nullable(),
  campaignCount: z.number(),
})

export type MetaAdsAccountRow = z.infer<typeof MetaAdsAccountSchema>

export const MetaAdsStatusSchema = z.object({
  configured: z.boolean(),
  connection: z
    .object({
      metaUserName: z.string().nullable(),
      status: z.enum(['ACTIVE', 'NEEDS_RECONNECT']),
      lastError: z.string().nullable(),
      connectedAt: z.string(),
      tokenExpiresAt: z.string().nullable(),
    })
    .nullable(),
  accounts: z.array(MetaAdsAccountSchema),
})

export type MetaAdsStatus = z.infer<typeof MetaAdsStatusSchema>

export const MetaImportResultSchema = z.object({
  campaigns: z.number(),
  adSets: z.number(),
  ads: z.number(),
})

export type MetaImportResult = z.infer<typeof MetaImportResultSchema>

/** What came back from Facebook Login (?metaAds=…). */
export type MetaConnectResult = 'connected' | 'denied' | 'expired' | 'missing-scope' | 'error'
