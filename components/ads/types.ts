import { CreativeFormat } from '@prisma/client'
import { z } from 'zod'

import { CLICK_URL_ERROR, isHttpsUrl } from '@/lib/safeUrl'

export const CreateCreativeSchema = z.object({
  campaignId: z.string().min(1, 'Campaign is required'),
  // Optional ad group of the same campaign; absent means campaign-wide (audit #23).
  adGroupId: z.string().min(1).optional(),
  name: z.string().min(1, 'Name is required').max(120),
  format: z.nativeEnum(CreativeFormat),
  size: z.string().regex(/^\d+x\d+$/),
  assetUrl: z.string().url('Must be a valid URL').optional(),
  assetId: z.string().min(1).optional(),
  native: z.record(z.string(), z.string()).optional(),
  clickUrl: z.string().refine(isHttpsUrl, CLICK_URL_ERROR),
})
export type CreateCreativeInput = z.infer<typeof CreateCreativeSchema>
