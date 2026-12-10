import type { BidStrategy, DeviceType, Objective, Pacing, PricingModel } from '@prisma/client'

// Campaign objectives shown as cards in step 1 of the campaign wizard.
// Picking one sets the objective and fills sensible bidding, budget and
// targeting defaults for it; everything stays editable in later steps.

export interface ObjectivePreset {
  objective: Objective
  label: string
  tagline: string
  blurb: string
  pricingModel: PricingModel
  bidStrategy: BidStrategy
  pacing: Pacing
  budgetInr: string
  dailyCapInr: string
  bidInr: string
  geos: string
  deviceTypes: DeviceType[]
  freqCap: string
  freqHours: string
  brandSafety: string
  highlights: string[]
}

const BRAND_SAFETY = 'scam, gambling, adult, violence'

export const OBJECTIVE_PRESETS: ObjectivePreset[] = [
  {
    objective: 'AWARENESS',
    label: 'Brand Awareness',
    tagline: 'Get recognised and remembered',
    blurb:
      'Introduce your brand or a new product to as many people as possible so they recognise and remember you.',
    pricingModel: 'CPM',
    bidStrategy: 'AUTO',
    pacing: 'STANDARD',
    budgetInr: '50000',
    dailyCapInr: '5000',
    bidInr: '120',
    geos: 'IN',
    deviceTypes: ['DESKTOP', 'MOBILE'],
    freqCap: '5',
    freqHours: '24',
    brandSafety: BRAND_SAFETY,
    highlights: ['Maximum reach', 'Predictable CPM', 'Desktop + mobile'],
  },
  {
    objective: 'CONVERSIONS',
    label: 'Sales / Conversions',
    tagline: 'Drive purchases and sign-ups',
    blurb: 'Get people to buy a product, sign up, or complete a checkout on your website or store.',
    // CPC until conversion tracking exists (see lib/conversionTracking.ts).
    pricingModel: 'CPC',
    bidStrategy: 'AUTO',
    pacing: 'STANDARD',
    budgetInr: '40000',
    dailyCapInr: '4000',
    bidInr: '12',
    geos: 'IN',
    deviceTypes: ['DESKTOP', 'MOBILE'],
    freqCap: '4',
    freqHours: '24',
    brandSafety: BRAND_SAFETY,
    highlights: ['Pay per click', 'Checkout focused', 'Auto bidding'],
  },
  {
    objective: 'LEADS',
    label: 'Lead Generation',
    tagline: 'Collect contact details',
    blurb:
      'Collect phone numbers, emails or form submissions from potential customers who want more info or a quote.',
    pricingModel: 'CPC',
    bidStrategy: 'AUTO',
    pacing: 'EVEN',
    budgetInr: '30000',
    dailyCapInr: '2000',
    bidInr: '12',
    geos: 'IN',
    deviceTypes: ['DESKTOP', 'MOBILE'],
    freqCap: '4',
    freqHours: '24',
    brandSafety: BRAND_SAFETY,
    highlights: ['Pay per click', 'High-intent audiences', 'Steady pacing'],
  },
  {
    objective: 'TRAFFIC',
    label: 'Traffic',
    tagline: 'Send visitors to a page',
    blurb: 'Send people from an ad to a specific webpage, blog post or landing page.',
    pricingModel: 'CPC',
    bidStrategy: 'AUTO',
    pacing: 'EVEN',
    budgetInr: '25000',
    dailyCapInr: '2500',
    bidInr: '8',
    geos: 'IN',
    deviceTypes: ['MOBILE', 'DESKTOP'],
    freqCap: '8',
    freqHours: '12',
    brandSafety: BRAND_SAFETY,
    highlights: ['Pay per click', 'Landing-page visits', 'Mobile-first'],
  },
]

export function getObjectivePreset(objective: string): ObjectivePreset | undefined {
  return OBJECTIVE_PRESETS.find(p => p.objective === objective)
}
