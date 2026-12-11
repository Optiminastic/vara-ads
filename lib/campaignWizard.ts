import type { AdDraftForm, WizardState } from '@/hooks/useCampaignWizard'
import { campaignRuleError } from '@/lib/campaignRules'
import { recommendationsFor } from '@/lib/campaignSmart'
import { creativeIssue, creativePayload } from '@/lib/creativeDraft'
import { parseGeos } from '@/lib/geo/geoList'
import { CLICK_URL_ERROR, isHttpsUrl } from '@/lib/safeUrl'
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

function validateBudgetStep(s: WizardState): string {
  if (Number(s.budgetInr) < 500) return 'Budget must be at least ₹500'
  if (Number(s.bidInr) < 1) return 'Bid must be at least ₹1'
  if (s.dailyCapInr && Number(s.dailyCapInr) < 100) return 'Daily cap must be at least ₹100'
  if (!s.startDate) return 'Start date is required'
  return campaignRuleError({ ...s, freqCap: '', freqHours: '' })
}

function validateTargetingStep(s: WizardState): string {
  const name = s.adGroupName.trim()
  if (name.length < 2 || name.length > 120) return 'Ad group name must be 2–120 characters'
  return campaignRuleError({ ...s, budgetInr: '', dailyCapInr: '', endDate: '' })
}

function validateAdsStep(s: WizardState): string {
  for (const ad of s.ads) {
    if (!isHttpsUrl(ad.clickUrl)) return `"${ad.name}": ${CLICK_URL_ERROR}`
    const issue = creativeIssue(ad)
    if (issue) return `"${ad.name}": ${issue}`
  }
  return ''
}

export function validateStep(step: number, s: WizardState): string {
  if (step === 1 && s.name.trim().length < 2) return 'Campaign name must be at least 2 characters'
  if (step === 2) return validateBudgetStep(s)
  if (step === 3) return validateTargetingStep(s)
  if (step === 4) return validateAdsStep(s)
  return ''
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

export function adsValid(ads: AdDraftForm[]): boolean {
  if (ads.length === 0) return false
  return ads.every(a => isHttpsUrl(a.clickUrl) && !creativeIssue(a))
}

export function geoCount(raw: string): number {
  return raw
    .split(/[\s,]+/)
    .map(g => g.trim().toUpperCase())
    .filter(g => g.length === 2).length
}
