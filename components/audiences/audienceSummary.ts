import { geoLabel, languageName } from "@/lib/geo/geoData"
import { BRAND_ICONS } from "./brandIcons"
import type { Chip } from "./PickerField"
import { BROWSERS, DEVICE_TYPES, OPERATING_SYSTEMS, WEEKDAYS, type AudienceRules, type GeoRule } from "./types"

// Turns audience rules into chips (form) and short text (list page).

export const geoKey = (g: Pick<GeoRule, "country" | "region" | "city">): string =>
  [g.country, g.region ?? "", g.city ?? ""].join("|")

const labelOf = (list: readonly { value: string; label: string }[], v: string): string =>
  list.find((o) => o.value === v)?.label ?? v

export function geoChips(r: AudienceRules): Chip[] {
  return r.geo.map((g) => ({ key: geoKey(g), label: geoLabel(g), mode: g.mode }))
}

export function osChips(r: AudienceRules): Chip[] {
  return r.os.values.map((v) => ({ key: v, label: labelOf(OPERATING_SYSTEMS, v), mode: r.os.mode, icon: BRAND_ICONS[v] }))
}

export function browserChips(r: AudienceRules): Chip[] {
  return r.browsers.values.map((v) => ({ key: v, label: labelOf(BROWSERS, v), mode: r.browsers.mode, icon: BRAND_ICONS[v] }))
}

export function languageChips(r: AudienceRules): Chip[] {
  return r.languages.map((l) => ({ key: l.code, label: languageName(l.code), mode: l.mode }))
}

const fmtHour = (h: number): string => `${String(h).padStart(2, "0")}:00`

/** "Mon 09:00–18:00" style runs per day; one chip per day with hours. */
export function scheduleChips(r: AudienceRules): Chip[] {
  return r.schedule.flatMap((hours, d) => {
    if (hours.length === 0) return []
    const day = WEEKDAYS[d] ?? ""
    if (hours.length === 24) return [{ key: String(d), label: `${day} all day` }]
    const runs: string[] = []
    let start = hours[0] ?? 0
    hours.forEach((h, i) => {
      const next = hours[i + 1]
      if (next !== h + 1) { runs.push(`${fmtHour(start)}–${fmtHour(h + 1)}`); if (next !== undefined) start = next }
    })
    return [{ key: String(d), label: `${day} ${runs.join(", ")}` }]
  })
}

/** Compact one-line summaries for the audiences list. */
export function ruleSummary(r: AudienceRules): { label: string; value: string }[] {
  const list = (chips: Chip[], none: string): string =>
    chips.length ? chips.map((c) => (c.mode === "exclude" ? `not ${c.label}` : c.label)).join(", ") : none
  return [
    { label: "Geo", value: list(geoChips(r), "Everywhere") },
    { label: "Devices", value: r.devices.length ? r.devices.map((d) => labelOf(DEVICE_TYPES, d)).join(", ") : "All devices" },
    { label: "OS", value: list(osChips(r), "Any") },
    { label: "Browser", value: list(browserChips(r), "Any") },
    { label: "Language", value: list(languageChips(r), "Any") },
    { label: "Schedule", value: list(scheduleChips(r), "Any time") },
  ]
}
