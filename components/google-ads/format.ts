const ACRONYMS = new Set(['cpa', 'cpc', 'cpm', 'cpv', 'roas', 'url'])

/** "RESPONSIVE_SEARCH_AD" -> "Responsive search ad". */
export function enumLabel(value: string): string {
  const words = value
    .toLowerCase()
    .split('_')
    .map(w => (ACRONYMS.has(w) ? w.toUpperCase() : w))
    .join(' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}

/** Micros in the Google Ads account's own currency, e.g. "₹2,500.00" or "$500.00". */
export function formatMicros(micros: bigint | number | null, currency: string): string {
  if (micros === null) return '—'
  const value = Number(micros) / 1_000_000
  try {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(value)
  } catch {
    return `${value.toFixed(2)} ${currency}`
  }
}

/** "1234567890" -> "123-456-7890", the way Google Ads shows account ids. */
export function customerIdLabel(id: string): string {
  return id.length === 10 ? `${id.slice(0, 3)}-${id.slice(3, 6)}-${id.slice(6)}` : id
}

/** "Imported 15 Dec 2026, 4:54 pm IST": fixed to IST so server and browser agree. */
export function syncedLabel(iso: string | Date | null): string {
  if (!iso) return 'Not imported yet'
  const d = typeof iso === 'string' ? new Date(iso) : iso
  const when = d.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  })
  return `Imported ${when} IST`
}
