import type { AssetType } from '@prisma/client'

import type { AssetKind, LibraryAsset } from '@/components/assets/types'

/** Must match the Rust upload limits in `dto/asset_library.rs`. */
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024
export const MAX_VIDEO_BYTES = 25 * 1024 * 1024
export const ACCEPTED_FILES =
  '.png,.jpg,.jpeg,.gif,.webp,.mp4,.webm,image/png,image/jpeg,image/gif,image/webp,video/mp4,video/webm'

export const KIND_TABS: { kind: AssetKind; label: string }[] = [
  { kind: 'image', label: 'Images' },
  { kind: 'gif', label: 'GIFs' },
  { kind: 'video', label: 'Videos' },
]

const ACCEPTED_MIME = new Set([
  'image/png',
  'image/jpeg',
  'image/gif',
  'image/webp',
  'video/mp4',
  'video/webm',
])

export function assetKind(type: AssetType, mime: string | null): AssetKind {
  if (type === 'VIDEO') return 'video'
  return mime === 'image/gif' ? 'gif' : 'image'
}

/** Upper-case short format label, e.g. "JPG", "GIF", "MP4". */
export function formatLabel(asset: Pick<LibraryAsset, 'mime' | 'name'>): string {
  const sub = asset.mime?.split('/')[1]
  if (sub === 'jpeg') return 'JPG'
  if (sub) return sub.toUpperCase()
  return asset.name.split('.').pop()?.toUpperCase() ?? '—'
}

export function formatKb(bytes: number | null): string {
  if (bytes === null) return '—'
  return Math.max(1, Math.round(bytes / 1024)).toLocaleString('en-IN')
}

export function formatDimensions(width: number | null, height: number | null): string {
  return width && height ? `${width}×${height}` : '—'
}

/** Client-side pre-check; the server re-checks the actual bytes. */
export function fileProblem(file: File): string | null {
  if (!ACCEPTED_MIME.has(file.type)) return 'Unsupported format'
  const cap = file.type.startsWith('video/') ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES
  if (file.size > cap) return `Too large (max ${cap / (1024 * 1024)} MB)`
  if (file.size === 0) return 'File is empty'
  return null
}
