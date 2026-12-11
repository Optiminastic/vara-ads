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

export interface SetupCheck {
  key: string
  label: string
  done: boolean
  step: number
}

export interface SetupChecksInput {
  name: string
  description: string
  budgetInr: string
  bidInr: string
  startDate: string
  geosLen: number
  deviceLen: number
  freqCap: string
  adsLen: number
  adsValid: boolean
}

export function setupChecks(s: SetupChecksInput): SetupCheck[] {
  return [
    { key: 'name', label: 'Campaign name', done: s.name.trim().length >= 2, step: 1 },
    { key: 'desc', label: 'Description', done: s.description.trim().length > 0, step: 1 },
    { key: 'budget', label: 'Budget set', done: Number(s.budgetInr) >= 500, step: 2 },
    { key: 'bid', label: 'Bid set', done: Number(s.bidInr) >= 1, step: 2 },
    { key: 'schedule', label: 'Start date set', done: Boolean(s.startDate), step: 2 },
    { key: 'geos', label: 'Geos targeted', done: s.geosLen > 0, step: 3 },
    { key: 'devices', label: 'Devices set', done: s.deviceLen > 0, step: 3 },
    { key: 'freq', label: 'Frequency cap', done: Number(s.freqCap) > 0, step: 3 },
    { key: 'ads', label: 'At least 1 ad', done: s.adsLen > 0 && s.adsValid, step: 4 },
  ]
}

export function setupScore(checks: SetupCheck[]): number {
  if (checks.length === 0) return 0
  const done = checks.filter(c => c.done).length
  return Math.round((done / checks.length) * 100)
}
