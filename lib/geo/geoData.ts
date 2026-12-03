import countries from "./countries.json"
import languages from "./languages.json"
import regions from "./regions.json"

// Geo and language reference data for audience targeting.
// Countries and languages come from the Unicode CLDR names built into Node
// (complete lists). Regions and cities are curated for the main markets;
// other countries are targeted as a whole.

export interface NamedCode {
  code: string
  name: string
}

type RegionMap = Record<string, Record<string, string[]>>
const REGIONS = regions as RegionMap

export const COUNTRIES: NamedCode[] = countries
export const LANGUAGES: NamedCode[] = languages

const COUNTRY_NAMES = new Map(COUNTRIES.map((c) => [c.code, c.name]))
const LANGUAGE_NAMES = new Map(LANGUAGES.map((l) => [l.code, l.name]))

export function countryName(code: string): string {
  return COUNTRY_NAMES.get(code) ?? code
}

export function languageName(code: string): string {
  return LANGUAGE_NAMES.get(code) ?? code
}

export function regionsOf(country: string): string[] {
  return Object.keys(REGIONS[country] ?? {}).sort((a, b) => a.localeCompare(b))
}

export function citiesOf(country: string, region: string): string[] {
  return [...(REGIONS[country]?.[region] ?? [])].sort((a, b) => a.localeCompare(b))
}

interface GeoParts {
  country: string
  region?: string | undefined
  city?: string | undefined
}

/** "India, Maharashtra, Mumbai" */
export function geoLabel(g: GeoParts): string {
  return [countryName(g.country), g.region, g.city].filter(Boolean).join(", ")
}
