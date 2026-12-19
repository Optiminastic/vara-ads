import { z } from 'zod'

// What a copied campaign keeps from Google/Meta, and Meta video details.
// Stored as JSON by the backend, so every read is validated here.

const DetailRowSchema = z.object({ label: z.string(), values: z.array(z.string()) })
export type DetailRow = z.infer<typeof DetailRowSchema>

const VideoSchema = z.object({
  id: z.string(),
  title: z.string().nullable().catch(null),
  url: z.string().nullable().catch(null),
  thumbUrl: z.string().nullable().catch(null),
  seconds: z.number().nullable().catch(null),
})
export type MetaVideo = z.infer<typeof VideoSchema>

const ImportedSettingsSchema = z.object({
  platform: z.string(),
  settings: z.array(DetailRowSchema).catch([]),
  targeting: z.array(DetailRowSchema).catch([]),
  videoAds: z.array(z.object({ ad: z.string(), video: z.string() })).catch([]),
})
export type ImportedSettings = z.infer<typeof ImportedSettingsSchema>

/** Readable rows ({label, values}); anything malformed is dropped. */
export function parseDetailRows(value: unknown): DetailRow[] {
  const rows = z.array(z.unknown()).safeParse(value)
  if (!rows.success) return []
  return rows.data.flatMap(r => {
    const row = DetailRowSchema.safeParse(r)
    return row.success ? [row.data] : []
  })
}

/** An ad set's targeting summary: {"rows": [...], "raw": {...}}. */
export function parseTargetingRows(value: unknown): DetailRow[] {
  const t = z.object({ rows: z.unknown() }).safeParse(value)
  return t.success ? parseDetailRows(t.data.rows) : []
}

export function parseVideo(value: unknown): MetaVideo | null {
  const v = VideoSchema.safeParse(value)
  return v.success ? v.data : null
}

export function parseImportedSettings(value: unknown): ImportedSettings | null {
  const s = ImportedSettingsSchema.safeParse(value)
  return s.success ? s.data : null
}

/** "1:15" for 75 seconds. */
export function durationLabel(seconds: number | null): string | null {
  if (seconds === null || seconds <= 0) return null
  const s = Math.round(seconds)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}
