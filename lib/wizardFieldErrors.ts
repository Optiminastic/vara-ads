import type { AdDraftForm, WizardState } from '@/hooks/useCampaignWizard'
import {
  CAP_ABOVE_BUDGET_ERROR,
  END_BEFORE_START_ERROR,
  FREQUENCY_CAP_ERROR,
  FREQUENCY_HOURS_ERROR,
} from '@/lib/campaignRules'
import { creativeIssue } from '@/lib/creativeDraft'
import { CLICK_URL_ERROR, isHttpsUrl } from '@/lib/safeUrl'

/** Field key → message. Ads use `ad:<id>:click` and `ad:<id>:content`. */
export type FieldErrors = Record<string, string>

const STEP_OF: Record<string, number> = {
  name: 1,
  budgetInr: 2,
  bidInr: 2,
  dailyCapInr: 2,
  startDate: 2,
  endDate: 2,
  adGroupName: 3,
  freqCap: 3,
  freqHours: 3,
}

export function stepOfField(field: string): number {
  return field.startsWith('ad:') ? 4 : (STEP_OF[field] ?? 0)
}

function isIntIn(value: string, min: number, max: number): boolean {
  const n = Number(value)
  return Number.isInteger(n) && n >= min && n <= max
}

function moneyErrors(s: WizardState, e: FieldErrors): void {
  if (!s.budgetInr.trim()) e.budgetInr = 'Enter a total budget'
  else if (!(Number(s.budgetInr) >= 500)) e.budgetInr = 'Minimum ₹500'
  if (!(Number(s.bidInr) >= 1)) e.bidInr = 'Minimum ₹1'
  if (s.dailyCapInr.trim()) {
    if (!(Number(s.dailyCapInr) >= 100)) e.dailyCapInr = 'Minimum ₹100, or leave blank'
    else if (Number(s.dailyCapInr) > Number(s.budgetInr)) e.dailyCapInr = CAP_ABOVE_BUDGET_ERROR
  }
}

function scheduleErrors(s: WizardState, e: FieldErrors): void {
  if (!s.startDate) e.startDate = 'Pick a start date'
  if (s.startDate && s.endDate && s.endDate <= s.startDate) e.endDate = END_BEFORE_START_ERROR
}

function targetingErrors(s: WizardState, e: FieldErrors): void {
  const name = s.adGroupName.trim().length
  if (name < 2 || name > 120) e.adGroupName = 'Use 2–120 characters'
  if (s.freqCap && !isIntIn(s.freqCap, 1, 1000)) e.freqCap = FREQUENCY_CAP_ERROR
  if (s.freqCap && s.freqHours && !isIntIn(s.freqHours, 1, 720)) e.freqHours = FREQUENCY_HOURS_ERROR
}

function adErrors(ads: AdDraftForm[], e: FieldErrors): void {
  for (const ad of ads) {
    if (!isHttpsUrl(ad.clickUrl)) e[`ad:${ad.id}:click`] = CLICK_URL_ERROR
    const issue = creativeIssue(ad)
    if (issue) e[`ad:${ad.id}:content`] = issue.charAt(0).toUpperCase() + issue.slice(1)
  }
}

/** Every invalid field of the wizard at once, not just the first (audit #30). */
export function wizardFieldErrors(s: WizardState): FieldErrors {
  const e: FieldErrors = {}
  if (s.name.trim().length < 2) e.name = 'At least 2 characters'
  moneyErrors(s, e)
  scheduleErrors(s, e)
  targetingErrors(s, e)
  adErrors(s.ads, e)
  return e
}

/** "1 field to fix" / "3 fields to fix". */
export function fieldsToFix(n: number): string {
  return n === 1 ? '1 field to fix' : `${n} fields to fix`
}

/** The bar under the step: one message, or a count pointing at the highlighted fields. */
export function stepSummary(step: number, errors: FieldErrors): string {
  const mine = Object.entries(errors).filter(([field]) => stepOfField(field) === step)
  if (mine.length === 0) return ''
  if (mine.length === 1) return mine[0]?.[1] ?? ''
  return `Fix the ${mine.length} highlighted fields above to continue.`
}
