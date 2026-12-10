import type { BidStrategy, PricingModel } from '@prisma/client'

// Varaads has no conversion pixel or conversion events yet, so a conversion
// can't be counted, charged or optimised. Until it does, pay-per-conversion
// pricing (CPA) and conversion-based bid strategies are hidden here and
// rejected by the API (Vara-Be src/dto/conversion_tracking.rs).
export const CONVERSION_TRACKING_READY = false

const CONVERSION_OPTIONS: readonly string[] = ['CPA', 'MAX_CONVERSIONS', 'TARGET_CPA']

/** True when this pricing model or bid strategy can be offered right now. */
export function isOfferable(value: PricingModel | BidStrategy): boolean {
  return CONVERSION_TRACKING_READY || !CONVERSION_OPTIONS.includes(value)
}

/** Keeps only the options that can be offered right now. */
export function offerableOptions<T extends { value: PricingModel | BidStrategy }>(
  options: readonly T[],
): T[] {
  return options.filter(o => isOfferable(o.value))
}
