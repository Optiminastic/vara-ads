import { CreativeFormat } from '@prisma/client'
import { z } from 'zod'

import { CLICK_URL_ERROR, isHttpsUrl } from '@/lib/safeUrl'

export const CreateCreativeSchema = z.object({
  campaignId: z.string().min(1, 'Campaign is required'),
  name: z.string().min(1, 'Name is required').max(120),
  format: z.nativeEnum(CreativeFormat),
  assetUrl: z.string().url('Must be a valid URL'),
  clickUrl: z.string().refine(isHttpsUrl, CLICK_URL_ERROR),
})
export type CreateCreativeInput = z.infer<typeof CreateCreativeSchema>
