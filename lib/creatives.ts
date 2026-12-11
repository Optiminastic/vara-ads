import type { CreativeFormat } from '@prisma/client'

export interface Dims {
  width: number
  height: number
}

/** Size used when none was chosen (older creatives). */
export const FORMAT_DIMS: Record<CreativeFormat, Dims> = {
  BANNER: { width: 728, height: 90 },
  NATIVE: { width: 300, height: 250 },
  VIDEO: { width: 1280, height: 720 },
  HTML5: { width: 300, height: 250 },
}

export const FORMAT_LABELS: Record<CreativeFormat, string> = {
  BANNER: 'Banner',
  NATIVE: 'Native',
  VIDEO: 'Video',
  HTML5: 'HTML5',
}

/** Standard sizes per format (audit #24). Keep in step with Vara-Be `allowed_sizes`. */
export const FORMAT_SIZES: Record<CreativeFormat, string[]> = {
  BANNER: ['728x90', '300x250', '320x50', '160x600', '300x600', '970x250'],
  NATIVE: ['1200x628', '1200x1200', '300x250'],
  VIDEO: ['1280x720', '1920x1080'],
  HTML5: ['300x250', '728x90', '160x600', '320x50'],
}

const SIZE_NAMES: Record<string, string> = {
  '728x90': 'Leaderboard',
  '300x250': 'Medium rectangle',
  '320x50': 'Mobile banner',
  '160x600': 'Wide skyscraper',
  '300x600': 'Half page',
  '970x250': 'Billboard',
  '1200x628': 'Landscape',
  '1200x1200': 'Square',
  '1280x720': 'HD 720p',
  '1920x1080': 'Full HD 1080p',
}

export function parseSize(key: string): Dims {
  const [w, h] = key.split('x').map(Number)
  return { width: w || 0, height: h || 0 }
}

export function sizeLabel(key: string): string {
  const { width, height } = parseSize(key)
  const name = SIZE_NAMES[key]
  return name ? `${width} × ${height} · ${name}` : `${width} × ${height}`
}

export function defaultSize(format: CreativeFormat): string {
  return FORMAT_SIZES[format][0] ?? '300x250'
}

/** Same shape (within 1%) and at least as large, so 2× files pass (audit #25). */
export function fitsSlot(actual: Dims, slot: Dims): boolean {
  if (actual.width < slot.width || actual.height < slot.height) return false
  const a = actual.width / actual.height
  const s = slot.width / slot.height
  return Math.abs((a - s) / s) <= 0.01
}
