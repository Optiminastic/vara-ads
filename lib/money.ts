// All money in Vara is stored as INR micros: 1 ₹ = 1,000,000 micros.
// Micros keep sub-paisa per-impression prices exact; never store money as floats.

export const MICROS_PER_INR = 1_000_000

const INR_FORMAT = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

interface FormatInrOptions {
  compact?: boolean
}

export function microsToInr(micros: number): number {
  return micros / MICROS_PER_INR
}

export function inrToMicros(inr: number): number {
  return Math.round(inr * MICROS_PER_INR)
}

// ₹1,23,456.78, or with `compact`: ₹12.5K, ₹1.2L, ₹3.4Cr (Indian numbering).
export function formatInr(micros: number, opts: FormatInrOptions = {}): string {
  const inr = microsToInr(micros)
  if (!opts.compact) return INR_FORMAT.format(inr)
  const abs = Math.abs(inr)
  const sign = inr < 0 ? '-' : ''
  if (abs >= 10_000_000) return `${sign}₹${(abs / 10_000_000).toFixed(1)}Cr`
  if (abs >= 100_000) return `${sign}₹${(abs / 100_000).toFixed(1)}L`
  if (abs >= 1_000) return `${sign}₹${(abs / 1_000).toFixed(1)}K`
  return INR_FORMAT.format(inr)
}

export function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toLocaleString()
}
