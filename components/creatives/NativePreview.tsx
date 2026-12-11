'use client'

import { type CreativeDraft, libraryUrl } from '@/lib/creativeDraft'

import { CreativePreviewMedia } from './CreativePreviewMedia'

interface Props {
  draft: CreativeDraft
}

function logoSrc(draft: CreativeDraft): string {
  const n = draft.native
  return n.logoAssetId ? libraryUrl(n.logoAssetId) : n.logoUrl.trim()
}

/** A native ad as a card: brand row, image, headline, description and button (audit #26/#28). */
export function NativePreview({ draft }: Props): React.JSX.Element {
  const n = draft.native
  const logo = logoSrc(draft)
  return (
    <div className="w-full max-w-[300px] overflow-hidden rounded-md border border-[rgba(55,50,47,0.12)] bg-white text-left">
      <div className="flex items-center gap-2 px-2.5 py-2">
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} alt="" className="size-6 rounded-full border object-cover" />
        ) : (
          <span className="size-6 rounded-full bg-[#EFEAE3]" />
        )}
        <span className="flex-1 truncate text-[11px] font-medium text-[#37322F]">
          {n.brandName || 'Brand name'}
        </span>
        <span className="text-muted-foreground text-[9px] tracking-wider uppercase">Ad</span>
      </div>
      <CreativePreviewMedia draft={draft} alt={n.headline} maxHeight="max-h-[300px]" />
      <div className="space-y-1 px-2.5 py-2">
        <p className="text-xs leading-snug font-semibold text-[#37322F]">
          {n.headline || 'Your headline'}
        </p>
        <p className="text-muted-foreground line-clamp-2 text-[11px] leading-snug">
          {n.description || 'Your description shows here.'}
        </p>
        <span className="mt-1 inline-block rounded-full bg-[#37322F] px-3 py-1 text-[10px] font-medium text-white">
          {n.ctaText || 'Learn more'}
        </span>
      </div>
    </div>
  )
}
