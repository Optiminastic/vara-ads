import { COUNTRIES } from './geoData'

const KNOWN = new Set(COUNTRIES.map(c => c.code))

/** Known ISO country codes from a comma-separated list, upper-cased, without duplicates. */
export function parseGeos(raw: string): string[] {
  const codes = raw
    .split(/[\s,]+/)
    .map(g => g.trim().toUpperCase())
    .filter(g => KNOWN.has(g))
  return [...new Set(codes)]
}

export function joinGeos(codes: string[]): string {
  return codes.join(', ')
}
