import type { CampaignStatus, PricingModel } from '@prisma/client'

import { formatInr } from '@/lib/money'

/** A bid with the pricing model it is charged by, e.g. "₹12.00 CPC". */
export function bidLabel(bidMicros: number, model: PricingModel): string {
  return `${formatInr(bidMicros)} ${model}`
}

export interface DeliveryTotals {
  spendMicros: number
  impressions: number
  clicks: number
  conversions: number
}

export interface RealizedCost {
  label: string
  /** null until there is something to divide by. */
  micros: number | null
}

/** The realised cost that matches how the campaign is charged. */
export function realizedCost(model: PricingModel, t: DeliveryTotals): RealizedCost {
  if (model === 'CPC') {
    return { label: 'Cost per click', micros: t.clicks > 0 ? t.spendMicros / t.clicks : null }
  }
  if (model === 'CPA') {
    const micros = t.conversions > 0 ? t.spendMicros / t.conversions : null
    return { label: 'Cost per conversion', micros }
  }
  const micros = t.impressions > 0 ? (t.spendMicros / t.impressions) * 1000 : null
  return { label: 'CPM realized', micros }
}

/** A draft, or a campaign whose start date is still ahead, hasn't started. */
export function hasStarted(status: CampaignStatus, startDate: Date, now: number): boolean {
  return status !== 'DRAFT' && startDate.getTime() <= now
}

/** "3 live" for a running campaign, otherwise "1 creative" / "3 creatives". */
export function creativesLabel(count: number, status: CampaignStatus): string {
  if (status === 'ACTIVE') return `${count} live`
  return `${count} ${count === 1 ? 'creative' : 'creatives'}`
}
