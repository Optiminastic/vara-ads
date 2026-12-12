import type { BidStrategy, CreativeFormat, Objective, Pacing, PricingModel } from '@prisma/client'

export interface ObjectiveRecs {
  pricingModel: PricingModel
  bidStrategy: BidStrategy
  pacing: Pacing
  format: CreativeFormat
  rationale: string
}

const RECS: Record<Objective, ObjectiveRecs> = {
  AWARENESS: {
    pricingModel: 'CPM',
    bidStrategy: 'AUTO',
    pacing: 'STANDARD',
    format: 'BANNER',
    rationale: 'Reach as many people as possible at a predictable CPM.',
  },
  TRAFFIC: {
    pricingModel: 'CPC',
    bidStrategy: 'AUTO',
    pacing: 'EVEN',
    format: 'NATIVE',
    rationale: 'Pay only for clicks that land people on your page.',
  },
  // CPC until conversion tracking exists: a conversion can't be counted yet,
  // so the closest thing that can be charged is the click to the store.
  CONVERSIONS: {
    pricingModel: 'CPC',
    bidStrategy: 'AUTO',
    pacing: 'STANDARD',
    format: 'NATIVE',
    rationale:
      'Pay for clicks to your store or checkout. Pay-per-sale needs conversion tracking, which is coming.',
  },
  LEADS: {
    pricingModel: 'CPC',
    bidStrategy: 'AUTO',
    pacing: 'EVEN',
    format: 'NATIVE',
    rationale:
      'Pay for clicks to your enquiry form. Pay-per-lead needs conversion tracking, which is coming.',
  },
}

export function recommendationsFor(objective: Objective): ObjectiveRecs {
  return RECS[objective]
}
