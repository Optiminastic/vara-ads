import type { BidStrategy, Objective, PricingModel } from '@prisma/client'

import { recommendationsFor } from '@/lib/campaignSmart'
import { isOfferable } from '@/lib/conversionTracking'

interface ObjectiveFit {
  pricingModels: readonly PricingModel[]
  bidStrategies: readonly BidStrategy[]
}

// Which ways of paying and bidding make sense for each objective. Paying or
// optimising for conversions only fits objectives that are about conversions;
// an awareness campaign never offers CPA or Max conversions.
const BASIC: ObjectiveFit = { pricingModels: ['CPM', 'CPC'], bidStrategies: ['MANUAL', 'AUTO'] }
const CONVERSION: ObjectiveFit = {
  pricingModels: ['CPM', 'CPC', 'CPA'],
  bidStrategies: ['MANUAL', 'AUTO', 'MAX_CONVERSIONS', 'TARGET_CPA'],
}
const FIT: Record<Objective, ObjectiveFit> = {
  AWARENESS: BASIC,
  TRAFFIC: BASIC,
  CONVERSIONS: CONVERSION,
  LEADS: CONVERSION,
}

/** True when this pricing model or bid strategy fits the objective and can be offered now. */
export function fitsObjective(value: PricingModel | BidStrategy, objective: Objective): boolean {
  const fit = FIT[objective]
  const listed =
    (fit.pricingModels as readonly string[]).includes(value) ||
    (fit.bidStrategies as readonly string[]).includes(value)
  return listed && isOfferable(value)
}

/** Keeps only the options that fit the objective and can be offered now. */
export function optionsForObjective<T extends { value: PricingModel | BidStrategy }>(
  options: readonly T[],
  objective: Objective,
): T[] {
  return options.filter(o => fitsObjective(o.value, objective))
}

export interface BiddingChoice {
  objective: Objective
  pricingModel: PricingModel
  bidStrategy: BidStrategy
}

/** Swaps a pricing model or bid strategy that doesn't fit the objective for the recommended one. */
export function fitToObjective(
  c: BiddingChoice,
): Pick<BiddingChoice, 'pricingModel' | 'bidStrategy'> {
  const recs = recommendationsFor(c.objective)
  return {
    pricingModel: fitsObjective(c.pricingModel, c.objective) ? c.pricingModel : recs.pricingModel,
    bidStrategy: fitsObjective(c.bidStrategy, c.objective) ? c.bidStrategy : recs.bidStrategy,
  }
}

export interface BidField {
  /** false when the strategy sets bids itself and a fixed bid would be ignored. */
  show: boolean
  label: string
  hint: string
}

/** How the bid field reads for each bid strategy. */
export function bidFieldFor(strategy: BidStrategy): BidField {
  switch (strategy) {
    case 'AUTO':
      return { show: true, label: 'Max bid', hint: 'Bids adjust automatically, never above this' }
    case 'TARGET_CPA':
      return { show: true, label: 'Target cost per conversion', hint: 'Average to aim for' }
    case 'MAX_CONVERSIONS':
      return { show: false, label: 'Bid', hint: 'Bids are set automatically to use your budget' }
    default:
      return { show: true, label: 'Bid', hint: 'Min ₹1' }
  }
}
