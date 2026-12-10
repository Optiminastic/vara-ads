// Cross-field campaign rules. The Rust API enforces the same rules
// (src/dto/campaign_rules.rs); these give the error before a round trip.

export const END_BEFORE_START_ERROR = 'End date must be after start date'
export const CAP_ABOVE_BUDGET_ERROR = "Daily cap can't be more than the total budget"
export const FREQUENCY_CAP_ERROR = 'Frequency cap must be 1 – 1,000 impressions per user'
export const FREQUENCY_HOURS_ERROR = 'Frequency window must be 1 – 720 hours'

export interface CampaignRuleValues {
  budgetInr: string
  dailyCapInr: string
  startDate: string
  endDate: string
  freqCap: string
  freqHours: string
}

function isIntIn(value: string, min: number, max: number): boolean {
  const n = Number(value)
  return Number.isInteger(n) && n >= min && n <= max
}

function scheduleAndBudgetError(v: CampaignRuleValues): string {
  if (v.startDate && v.endDate && v.endDate <= v.startDate) return END_BEFORE_START_ERROR
  const capTooHigh = v.dailyCapInr && v.budgetInr && Number(v.dailyCapInr) > Number(v.budgetInr)
  return capTooHigh ? CAP_ABOVE_BUDGET_ERROR : ''
}

function frequencyError(v: CampaignRuleValues): string {
  if (!v.freqCap) return ''
  if (!isIntIn(v.freqCap, 1, 1000)) return FREQUENCY_CAP_ERROR
  return v.freqHours && !isIntIn(v.freqHours, 1, 720) ? FREQUENCY_HOURS_ERROR : ''
}

/** First broken rule as a user-facing message, or '' when all pass. Empty fields are skipped. */
export function campaignRuleError(v: CampaignRuleValues): string {
  return scheduleAndBudgetError(v) || frequencyError(v)
}
