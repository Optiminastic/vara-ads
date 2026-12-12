import type { WizardState } from '@/hooks/useCampaignWizard'
import { stepOfField, wizardFieldErrors } from '@/lib/wizardFieldErrors'

export interface SetupProgress {
  /** Required steps (Campaign, Budget, Targeting, Ads) that are complete. */
  done: number
  total: number
  /** done / total as 0–100: it reaches 100 when every required step is complete. */
  percent: number
}

const REQUIRED_STEPS = [1, 2, 3, 4] as const

/**
 * The setup ring counts completed steps, not a mix of optional extras (audit #32).
 * A step is complete once the user has moved past it (`furthestStep` is beyond
 * it) and none of its fields has an error. Ads are optional in the wizard
 * (they can be added after saving), so an Ads step with no ads still counts.
 * Pre-filled defaults alone don't count, and optional fields (description,
 * frequency cap, geos, devices) never change the score.
 */
export function setupProgress(s: WizardState, furthestStep: number): SetupProgress {
  const broken = new Set(Object.keys(wizardFieldErrors(s)).map(stepOfField))
  const complete = (step: number): boolean => step < furthestStep && !broken.has(step)
  const done = REQUIRED_STEPS.filter(complete).length
  const total = REQUIRED_STEPS.length
  return { done, total, percent: Math.round((done / total) * 100) }
}
