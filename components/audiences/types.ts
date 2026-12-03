import { z } from "zod"

// Audience targeting rules. Stored as one JSON document per audience and
// validated again, field by field, by the Rust API.

export const RULE_MODES = ["include", "exclude"] as const
export type RuleMode = (typeof RULE_MODES)[number]

export const DEVICE_TYPES = [
  { value: "desktop", label: "Desktop" },
  { value: "phone", label: "Phone" },
  { value: "tablet", label: "Tablet" },
  { value: "connected_device", label: "Connected device" },
] as const

export const OPERATING_SYSTEMS = [
  { value: "windows", label: "Windows" },
  { value: "linux", label: "Linux" },
  { value: "macos", label: "macOS" },
  { value: "android", label: "Android" },
  { value: "ios", label: "iOS" },
] as const

export const BROWSERS = [
  { value: "chrome", label: "Chrome" },
  { value: "safari", label: "Safari" },
  { value: "firefox", label: "Firefox" },
  { value: "opera", label: "Opera" },
  { value: "ie", label: "Internet Explorer" },
  { value: "edge", label: "Edge" },
  { value: "samsung", label: "Samsung Internet" },
  { value: "miui", label: "MIUI Browser" },
  { value: "android_webview", label: "Android WebView" },
] as const

export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const

type Values<T extends readonly { value: string }[]> = T[number]["value"]
const values = <T extends readonly { value: string }[]>(list: T): [Values<T>, ...Values<T>[]] =>
  list.map((o) => o.value) as [Values<T>, ...Values<T>[]]

const ModeSchema = z.enum(RULE_MODES)

export const GeoRuleSchema = z.object({
  country: z.string().regex(/^[A-Z]{2}$/),
  region: z.string().min(1).max(80).optional(),
  city: z.string().min(1).max(80).optional(),
  mode: ModeSchema,
})
export type GeoRule = z.infer<typeof GeoRuleSchema>

export const LanguageRuleSchema = z.object({ code: z.string().regex(/^[a-z]{2}$/), mode: ModeSchema })
export type LanguageRule = z.infer<typeof LanguageRuleSchema>

const listRule = <T extends [string, ...string[]]>(opts: T) =>
  z.object({ mode: ModeSchema, values: z.array(z.enum(opts)).max(opts.length) })

export const AudienceRulesSchema = z.object({
  geo: z.array(GeoRuleSchema).max(500),
  devices: z.array(z.enum(values(DEVICE_TYPES))).max(DEVICE_TYPES.length),
  os: listRule(values(OPERATING_SYSTEMS)),
  browsers: listRule(values(BROWSERS)),
  languages: z.array(LanguageRuleSchema).max(200),
  /** 7 days (Mon..Sun), each the hours 0-23 when ads may run. All empty = any time. */
  schedule: z.array(z.array(z.number().int().min(0).max(23)).max(24)).length(7),
})
export type AudienceRules = z.infer<typeof AudienceRulesSchema>
export type DeviceType = AudienceRules["devices"][number]
export type OsValue = AudienceRules["os"]["values"][number]
export type BrowserValue = AudienceRules["browsers"]["values"][number]

export const CreateAudienceSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  rules: AudienceRulesSchema,
})
export type CreateAudienceInput = z.infer<typeof CreateAudienceSchema>

export function emptyRules(): AudienceRules {
  return {
    geo: [],
    devices: [],
    os: { mode: "include", values: [] },
    browsers: { mode: "include", values: [] },
    languages: [],
    schedule: [[], [], [], [], [], [], []],
  }
}
