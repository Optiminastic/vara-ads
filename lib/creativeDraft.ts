import type { CreativeFormat } from '@prisma/client'

import { type Dims, FORMAT_SIZES, defaultSize, fitsSlot, parseSize } from '@/lib/creatives'

export interface NativeDraft {
  headline: string
  description: string
  ctaText: string
  brandName: string
  logoUrl: string
  logoAssetId: string
  /** File name of an uploaded logo, for display. */
  logoName: string
}

/** What the browser found at the media URL: its size, or that it didn't load. */
export type MediaCheck = { url: string; size: Dims } | { url: string; failed: true }

/** The editable content of one ad: format, size, media and native text. */
export interface CreativeDraft {
  format: CreativeFormat
  size: string
  /** A pasted link, or the library preview path of an uploaded file. */
  assetUrl: string
  /** Set when the file came from the Asset library (upload). */
  assetId: string
  /** File name of an uploaded file, for display. */
  assetName: string
  checked: MediaCheck | null
  native: NativeDraft
}

export const EMPTY_NATIVE: NativeDraft = {
  headline: '',
  description: '',
  ctaText: 'Learn more',
  brandName: '',
  logoUrl: '',
  logoAssetId: '',
  logoName: '',
}

export function emptyCreative(format: CreativeFormat = 'BANNER'): CreativeDraft {
  return {
    format,
    size: defaultSize(format),
    assetUrl: '',
    assetId: '',
    assetName: '',
    checked: null,
    native: EMPTY_NATIVE,
  }
}

/** Keeps the size valid when the format changes. */
export function withFormat(d: CreativeDraft, format: CreativeFormat): Partial<CreativeDraft> {
  const size = FORMAT_SIZES[format].includes(d.size) ? d.size : defaultSize(format)
  return { format, size }
}

export function libraryUrl(assetId: string): string {
  return `/api/assets/${encodeURIComponent(assetId)}/content`
}

function isLink(url: string): boolean {
  try {
    const u = new URL(url)
    return u.protocol === 'https:' || u.protocol === 'http:'
  } catch {
    return false
  }
}

function mediaIssue(d: CreativeDraft): string {
  if (!d.assetId && !isLink(d.assetUrl)) return 'add an image: upload a file or paste a direct link'
  if (d.format === 'HTML5') return ''
  const c = d.checked
  if (!c || c.url !== d.assetUrl) return 'still checking the file, try again in a moment'
  if ('failed' in c) return "the link doesn't open as an image or video file"
  const slot = parseSize(d.size)
  if (fitsSlot(c.size, slot)) return ''
  return `the file is ${c.size.width}×${c.size.height} but a ${slot.width}×${slot.height} ad needs that shape`
}

function nativeIssue(n: NativeDraft): string {
  if (!n.headline.trim()) return 'add a headline'
  if (n.headline.trim().length > 50) return 'headline is over 50 characters'
  if (!n.description.trim()) return 'add a description'
  if (n.description.trim().length > 150) return 'description is over 150 characters'
  if (!n.brandName.trim()) return 'add the brand name'
  if (!n.ctaText.trim()) return 'add the button text'
  if (!n.logoAssetId && !isLink(n.logoUrl)) return 'add a logo'
  return ''
}

/** First problem with the ad, in words, or ''. */
export function creativeIssue(d: CreativeDraft): string {
  return mediaIssue(d) || (d.format === 'NATIVE' ? nativeIssue(d.native) : '')
}

export interface CreativePayload {
  format: CreativeFormat
  size: string
  assetUrl?: string
  assetId?: string
  native?: Record<string, string>
}

export function creativePayload(d: CreativeDraft): CreativePayload {
  const media = d.assetId ? { assetId: d.assetId } : { assetUrl: d.assetUrl.trim() }
  if (d.format !== 'NATIVE') return { format: d.format, size: d.size, ...media }
  const n = d.native
  const logo = n.logoAssetId ? { logoAssetId: n.logoAssetId } : { logoUrl: n.logoUrl.trim() }
  const text = {
    headline: n.headline,
    description: n.description,
    ctaText: n.ctaText,
    brandName: n.brandName,
  }
  return { format: d.format, size: d.size, ...media, native: { ...text, ...logo } }
}
