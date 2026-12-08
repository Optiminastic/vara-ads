import { BidStrategy, CampaignStatus, DeviceType, PricingModel } from '@prisma/client'
import { z } from 'zod'

import { AssetSelectionSchema } from '@/components/assets/types'

export const CreateAdGroupSchema = z.object({
  campaignId: z.string().min(1, 'Campaign is required'),
  name: z.string().min(2, 'Name must be at least 2 characters').max(120),
  status: z.nativeEnum(CampaignStatus).default(CampaignStatus.DRAFT),
  bidInr: z.number().min(1, 'Bid must be at least ₹1').max(10_000),
  pricingModel: z.nativeEnum(PricingModel).default(PricingModel.CPM),
  bidStrategy: z.nativeEnum(BidStrategy).default(BidStrategy.MANUAL),
  dailyCapInr: z.number().min(100).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  geos: z.array(z.string().length(2)).default([]),
  deviceTypes: z.array(z.nativeEnum(DeviceType)).default([]),
  audienceId: z.string().min(1).optional(),
  assets: AssetSelectionSchema.optional(),
})
export type CreateAdGroupInput = z.infer<typeof CreateAdGroupSchema>

export const UpdateAdGroupSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  status: z.nativeEnum(CampaignStatus).optional(),
  bidInr: z.number().min(1).max(10_000).optional(),
  pricingModel: z.nativeEnum(PricingModel).optional(),
  bidStrategy: z.nativeEnum(BidStrategy).optional(),
  dailyCapInr: z.number().min(100).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
})
export type UpdateAdGroupInput = z.infer<typeof UpdateAdGroupSchema>
