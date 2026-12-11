import type {
  BidStrategy,
  Campaign,
  CampaignStatus,
  Objective,
  Pacing,
  PricingModel,
  Vertical,
} from '@prisma/client'

import { fitsObjective } from '@/lib/campaignBidding'
import { campaignRuleError } from '@/lib/campaignRules'
import { microsToInr } from '@/lib/money'
import type { updateCampaign } from '@/services/campaigns'

export interface CampaignEditFormState {
  name: string
  description: string
  vertical: Vertical
  status: CampaignStatus
  /** Read-only here: decides which pricing models and strategies are offered. */
  objective: Objective
  pricingModel: PricingModel
  bidStrategy: BidStrategy
  pacing: Pacing
  budgetInr: string
  dailyCapInr: string
  bidInr: string
  frequencyCapPerUser: string
  frequencyCapHours: string
  startDate: string
  endDate: string
  brandSafetyKeywords: string
}

function toIso(d: Date): string {
  return d.toISOString().slice(0, 10)
}

// Client-safe campaign shape: money columns arrive as INR micros numbers
// (Prisma BigInt converted on the server).
export type EditableCampaign = Pick<
  Campaign,
  | 'id'
  | 'name'
  | 'description'
  | 'vertical'
  | 'status'
  | 'objective'
  | 'pricingModel'
  | 'bidStrategy'
  | 'pacing'
  | 'frequencyCapPerUser'
  | 'frequencyCapHours'
  | 'startDate'
  | 'endDate'
  | 'brandSafetyKeywords'
> & {
  budgetMicros: number
  bidMicros: number
  dailyCapMicros: number | null
}

export function fromCampaign(c: EditableCampaign): CampaignEditFormState {
  return {
    name: c.name,
    description: c.description ?? '',
    vertical: c.vertical,
    status: c.status,
    objective: c.objective,
    pricingModel: c.pricingModel,
    bidStrategy: c.bidStrategy,
    pacing: c.pacing,
    budgetInr: microsToInr(c.budgetMicros).toFixed(2),
    dailyCapInr: c.dailyCapMicros !== null ? microsToInr(c.dailyCapMicros).toFixed(2) : '',
    bidInr: microsToInr(c.bidMicros).toFixed(2),
    frequencyCapPerUser: c.frequencyCapPerUser?.toString() ?? '',
    frequencyCapHours: c.frequencyCapHours?.toString() ?? '',
    startDate: toIso(c.startDate),
    endDate: c.endDate ? toIso(c.endDate) : '',
    brandSafetyKeywords: c.brandSafetyKeywords.join(', '),
  }
}

type UpdateInput = Parameters<typeof updateCampaign>[1]

/** Builds the PATCH body for the campaign from the edit form. */
export function toUpdateInput(form: CampaignEditFormState): UpdateInput {
  const keywords = form.brandSafetyKeywords
    .split(',')
    .map(k => k.trim())
    .filter(k => k.length > 0)
  return {
    name: form.name,
    description: form.description || undefined,
    vertical: form.vertical,
    status: form.status,
    pricingModel: form.pricingModel,
    bidStrategy: form.bidStrategy,
    pacing: form.pacing,
    budgetInr: parseFloat(form.budgetInr),
    dailyCapInr: form.dailyCapInr ? parseFloat(form.dailyCapInr) : undefined,
    bidInr: parseFloat(form.bidInr),
    frequencyCapPerUser: form.frequencyCapPerUser
      ? parseInt(form.frequencyCapPerUser, 10)
      : undefined,
    // The window picker shows "Per day" until changed, so that is what gets saved.
    frequencyCapHours: form.frequencyCapPerUser
      ? parseInt(form.frequencyCapHours || '24', 10)
      : undefined,
    startDate: new Date(form.startDate),
    endDate: form.endDate ? new Date(form.endDate) : undefined,
    brandSafetyKeywords: keywords,
  }
}

/** First broken campaign rule in the edit form, or '' when it can be saved. */
export function validateEditForm(form: CampaignEditFormState): string {
  if (!fitsObjective(form.pricingModel, form.objective)) {
    return "Pick a pricing model: the saved one isn't available for this objective."
  }
  if (!fitsObjective(form.bidStrategy, form.objective)) {
    return "Pick a bid strategy: the saved one isn't available for this objective."
  }
  return campaignRuleError({
    budgetInr: form.budgetInr,
    dailyCapInr: form.dailyCapInr,
    startDate: form.startDate,
    endDate: form.endDate,
    freqCap: form.frequencyCapPerUser,
    freqHours: form.frequencyCapHours,
  })
}
