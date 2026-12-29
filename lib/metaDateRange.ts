// Date filter of the Meta Ads page. Days are each ad account's own calendar
// days (Meta reports in the account's time zone); results go back 90 days.

export const META_PRESETS = [
  ['today', 'Today'],
  ['yesterday', 'Yesterday'],
  ['last_7d', 'Last 7 days'],
  ['last_14d', 'Last 14 days'],
  ['last_30d', 'Last 30 days'],
  ['last_90d', 'Last 90 days'],
  ['this_month', 'This month'],
  ['last_month', 'Last month'],
] as const

export type MetaPreset = (typeof META_PRESETS)[number][0]
export const DEFAULT_META_PRESET: MetaPreset = 'last_30d'
/** Oldest day kept: today minus this many days. */
export const META_DAYS_KEPT = 90

/** What the URL asks for: a preset, or a custom since/until (YYYY-MM-DD). */
export type MetaRangeChoice =
  | { kind: 'preset'; preset: MetaPreset }
  | { kind: 'custom'; since: string; until: string }

export interface MetaRange {
  since: string
  until: string
  /** The custom range reached past what's kept and was shortened. */
  clamped: boolean
}

const DAY = /^\d{4}-\d{2}-\d{2}$/

function isDay(v: string | undefined | null): v is string {
  return !!v && DAY.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`))
}

function isPreset(v: string | undefined | null): v is MetaPreset {
  return META_PRESETS.some(([key]) => key === v)
}

export function parseMetaRange(params: Record<string, string | undefined>): MetaRangeChoice {
  const { since, until, range } = params
  if (isDay(since) && isDay(until)) {
    return since <= until
      ? { kind: 'custom', since, until }
      : { kind: 'custom', since: until, until: since }
  }
  return { kind: 'preset', preset: isPreset(range) ? range : DEFAULT_META_PRESET }
}

/** Today's date (YYYY-MM-DD) in a time zone; UTC if the zone is unknown. */
export function todayIn(timeZone: string | null, now = new Date()): string {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: timeZone ?? 'UTC' }).format(now)
  } catch {
    return now.toISOString().slice(0, 10)
  }
}

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

function monthStart(day: string): string {
  return `${day.slice(0, 7)}-01`
}

function presetRange(preset: MetaPreset, today: string): [string, string] {
  const yesterday = addDays(today, -1)
  switch (preset) {
    case 'today':
      return [today, today]
    case 'yesterday':
      return [yesterday, yesterday]
    case 'this_month':
      return [monthStart(today), today]
    case 'last_month': {
      const end = addDays(monthStart(today), -1)
      return [monthStart(end), end]
    }
    default: {
      // Like Meta: "Last N days" ends yesterday.
      const days = Number(preset.replace(/\D/g, ''))
      return [addDays(today, -days), yesterday]
    }
  }
}

function clamp(d: string, lo: string, hi: string): string {
  if (d < lo) return lo
  return d > hi ? hi : d
}

/** The days a choice covers for one account, kept within the last 90 days and today. */
export function resolveMetaRange(
  choice: MetaRangeChoice,
  timeZone: string | null,
  now = new Date(),
): MetaRange {
  const today = todayIn(timeZone, now)
  const oldest = addDays(today, -META_DAYS_KEPT)
  const [since, until] =
    choice.kind === 'preset' ? presetRange(choice.preset, today) : [choice.since, choice.until]
  const s = clamp(since, oldest, today)
  const u = clamp(until, s, today)
  return { since: s, until: u, clamped: choice.kind === 'custom' && (s !== since || u !== until) }
}

/** "1 Dec – 22 Dec 2026", or one day. */
export function metaRangeLabel(r: { since: string; until: string }): string {
  const fmt = (day: string, year: boolean): string =>
    new Date(`${day}T00:00:00Z`).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      ...(year ? { year: 'numeric' } : {}),
      timeZone: 'UTC',
    })
  return r.since === r.until ? fmt(r.since, true) : `${fmt(r.since, false)} – ${fmt(r.until, true)}`
}
