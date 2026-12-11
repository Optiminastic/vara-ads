import {
  BidStrategy,
  CampaignStatus,
  CreativeFormat,
  DeviceType,
  Objective,
  Pacing,
  PricingModel,
  Vertical,
} from '@prisma/client'
import { z } from 'zod'

import { CAP_ABOVE_BUDGET_ERROR, END_BEFORE_START_ERROR } from '@/lib/campaignRules'
import { CLICK_URL_ERROR, isHttpsUrl } from '@/lib/safeUrl'

export const VerticalEnum = z.nativeEnum(Vertical)
export const StatusEnum = z.nativeEnum(CampaignStatus)
export const ObjectiveEnum = z.nativeEnum(Objective)
export const CreativeFormatEnum = z.nativeEnum(CreativeFormat)
export const DeviceTypeEnum = z.nativeEnum(DeviceType)
export const PricingModelEnum = z.nativeEnum(PricingModel)
export const BidStrategyEnum = z.nativeEnum(BidStrategy)
export const PacingEnum = z.nativeEnum(Pacing)

export const UpdateCampaignSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  description: z.string().max(1000).optional(),
  vertical: VerticalEnum.optional(),
  objective: ObjectiveEnum.optional(),
  status: StatusEnum.optional(),
  pricingModel: PricingModelEnum.optional(),
  bidStrategy: BidStrategyEnum.optional(),
  pacing: PacingEnum.optional(),
  budgetInr: z.number().min(500).max(100_000_000).optional(),
  dailyCapInr: z.number().min(100).optional(),
  bidInr: z.number().min(1).max(10_000).optional(),
  frequencyCapPerUser: z.number().int().min(1).max(1000).optional(),
  frequencyCapHours: z.number().int().min(1).max(720).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  conversionWindowDays: z.number().int().min(1).max(90).optional(),
  brandSafetyKeywords: z.array(z.string().min(1).max(60)).max(50).optional(),
})
export type UpdateCampaignInput = z.infer<typeof UpdateCampaignSchema>

export const TargetingSchema = z.object({
  geos: z.array(z.string().length(2)).default([]),
  deviceTypes: z.array(DeviceTypeEnum).default([]),
})
export type TargetingInput = z.infer<typeof TargetingSchema>

export const AdDraftSchema = z.object({
  name: z.string().min(1).max(100),
  format: CreativeFormatEnum,
  size: z.string().regex(/^\d+x\d+$/),
  clickUrl: z.string().refine(isHttpsUrl, CLICK_URL_ERROR),
  assetUrl: z.string().url('Must be a valid URL').optional(),
  assetId: z.string().min(1).optional(),
  native: z.record(z.string(), z.string()).optional(),
})
export type AdDraft = z.infer<typeof AdDraftSchema>

export const CreateCampaignWizardSchema = z
  .object({
    name: z.string().min(2).max(120),
    description: z.string().max(1000).optional(),
    vertical: VerticalEnum,
    objective: ObjectiveEnum,
    status: StatusEnum.default(CampaignStatus.DRAFT),
    pricingModel: PricingModelEnum.default(PricingModel.CPM),
    bidStrategy: BidStrategyEnum.default(BidStrategy.MANUAL),
    pacing: PacingEnum.default(Pacing.STANDARD),
    budgetInr: z.number().min(500).max(100_000_000),
    dailyCapInr: z.number().min(100).optional(),
    bidInr: z.number().min(1).max(10_000),
    frequencyCapPerUser: z.number().int().min(1).max(1000).optional(),
    frequencyCapHours: z.number().int().min(1).max(720).optional(),
    startDate: z.coerce.date(),
    endDate: z.coerce.date().optional(),
    brandSafetyKeywords: z.array(z.string().min(1).max(60)).max(50).default([]),
    geos: z.array(z.string().length(2)).default([]),
    deviceTypes: z.array(DeviceTypeEnum).default([]),
    ads: z.array(AdDraftSchema).max(3).default([]),
    creativeIds: z.array(z.string().min(1)).max(100).optional(),
    adGroup: z
      .object({ name: z.string().min(2).max(120), audienceId: z.string().min(1).optional() })
      .optional(),
  })
  .refine(d => !d.endDate || d.endDate > d.startDate, {
    message: END_BEFORE_START_ERROR,
    path: ['endDate'],
  })
  .refine(d => d.dailyCapInr === undefined || d.dailyCapInr <= d.budgetInr, {
    message: CAP_ABOVE_BUDGET_ERROR,
    path: ['dailyCapInr'],
  })
export type CreateCampaignWizardInput = z.infer<typeof CreateCampaignWizardSchema>
