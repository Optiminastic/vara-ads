'use client'

import type { CreativeDraft } from '@/lib/creativeDraft'
import { parseSize } from '@/lib/creatives'

interface Props {
  draft: CreativeDraft
  alt: string
  /** Tailwind max-height class for the media box. */
  maxHeight?: string
}

/** An empty box of the slot's shape, as an image so it scales like the real file. */
function placeholder(width: number, height: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#EFEAE3"/><text x="50%" y="50%" fill="#9A938C" font-family="sans-serif" font-size="${Math.max(10, Math.min(width, height) / 6)}" text-anchor="middle" dominant-baseline="middle">${width}×${height}</text></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

function usable(draft: CreativeDraft): boolean {
  const c = draft.checked
  if (draft.format === 'HTML5') return false
  return Boolean(c && c.url === draft.assetUrl && !('failed' in c))
}

/** The ad's image or video; a labelled box of the right shape until a file loads. */
export function CreativePreviewMedia({
  draft,
  alt,
  maxHeight = 'max-h-[240px]',
}: Props): React.JSX.Element {
  const slot = parseSize(draft.size)
  const box = `block h-auto w-auto max-w-full ${maxHeight} rounded-sm object-contain`
  if (!usable(draft)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={placeholder(slot.width, slot.height)}
        alt=""
        width={slot.width}
        height={slot.height}
        className={box}
      />
    )
  }
  if (draft.format === 'VIDEO') {
    return <video src={draft.assetUrl} className={box} muted loop autoPlay playsInline />
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={draft.assetUrl} alt={alt} className={box} />
}
