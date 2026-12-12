import type { WizardState } from '@/hooks/useCampaignWizard'
import { recommendationsFor } from '@/lib/campaignSmart'
import { creativePayload } from '@/lib/creativeDraft'
import { parseGeos } from '@/lib/geo/geoList'
import { stepSummary, wizardFieldErrors } from '@/lib/wizardFieldErrors'
import type { createCampaignWizard } from '@/services/campaigns'

const today = new Date().toISOString().slice(0, 10)
// Start on the setup the wizard recommends, so its tip and the defaults agree.
const START_RECS = recommendationsFor('AWARENESS')

export const INITIAL_WIZARD: WizardState = {
  name: '',
  description: '',
  vertical: 'ECOMMERCE',
  objective: 'AWARENESS',
  status: 'DRAFT',
  budgetInr: '10000',
  dailyCapInr: '',
  bidInr: '100',
  pricingModel: START_RECS.pricingModel,
  bidStrategy: START_RECS.bidStrategy,
  pacing: START_RECS.pacing,
  startDate: today,
  endDate: '',
  geos: '',
  deviceTypes: [],
  freqCap: '',
  freqHours: '24',
  brandSafety: '',
  ads: [],
  creativeIds: [],
  adGroupName: 'Ad group 1',
  audienceId: '',
}

export function isValidUrl(url: string): boolean {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

/** '' when the step is valid; otherwise what to fix (per-field messages are shown inline). */
export function validateStep(step: number, s: WizardState): string {
  return stepSummary(step, wizardFieldErrors(s))
}

export function buildPayload(s: WizardState): Parameters<typeof createCampaignWizard>[0] {
  const parseList = (raw: string): string[] =>
    raw
      .split(',')
      .map(x => x.trim())
      .filter(Boolean)
  return {
    name: s.name,
    description: s.description || undefined,
    vertical: s.vertical,
    objective: s.objective,
    status: s.status,
    pricingModel: s.pricingModel,
    bidStrategy: s.bidStrategy,
    pacing: s.pacing,
    budgetInr: Number(s.budgetInr),
    dailyCapInr: s.dailyCapInr ? Number(s.dailyCapInr) : undefined,
    bidInr: Number(s.bidInr),
    startDate: new Date(s.startDate),
    endDate: s.endDate ? new Date(s.endDate) : undefined,
    frequencyCapPerUser: s.freqCap ? Number(s.freqCap) : undefined,
    frequencyCapHours: s.freqCap && s.freqHours ? Number(s.freqHours) : undefined,
    brandSafetyKeywords: parseList(s.brandSafety),
    // A saved audience brings its own places and devices.
    geos: s.audienceId ? [] : parseGeos(s.geos),
    deviceTypes: s.audienceId ? [] : s.deviceTypes,
    adGroup: {
      name: s.adGroupName.trim(),
      ...(s.audienceId ? { audienceId: s.audienceId } : {}),
    },
    ads: s.ads.map(ad => ({ name: ad.name, clickUrl: ad.clickUrl, ...creativePayload(ad) })),
    creativeIds: s.creativeIds,
  }
}

export function geoCount(raw: string): number {
  return raw
    .split(/[\s,]+/)
    .map(g => g.trim().toUpperCase())
    .filter(g => g.length === 2).length
}
