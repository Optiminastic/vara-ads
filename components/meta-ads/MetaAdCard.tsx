import { enumLabel } from '@/components/google-ads/format'

import { MetaAdMedia, videoName } from './MetaAdMedia'
import type { MetaImportedAd } from './importedTypes'

const CAN_COPY = new Set(['IMAGE', 'CAROUSEL'])

function sizeLabel(ad: MetaImportedAd): string {
  return ad.width && ad.height ? ` · ${ad.width}×${ad.height}` : ''
}

function kindLabel(ad: MetaImportedAd): string {
  const shape = ad.kind === 'CAROUSEL' ? ` (${ad.cards.length} cards)` : sizeLabel(ad)
  const copy = CAN_COPY.has(ad.kind) ? '' : ' · not copied to Varaads'
  return `${enumLabel(ad.kind)}${shape} · ${enumLabel(ad.status)}${copy}`
}

function AdText({ ad }: { ad: MetaImportedAd }): React.JSX.Element {
  return (
    <div className="min-w-0 text-xs">
      <p className="font-medium text-[#37322F]">{ad.name || enumLabel(ad.kind)}</p>
      <p className="text-muted-foreground text-[11px]">{kindLabel(ad)}</p>
      {ad.kind === 'VIDEO' && (
        <p className="mt-1 text-[11px] text-[#37322F]">
          Video: {videoName(ad.video)} · stays on Meta; upload it in Varaads to run this ad.
        </p>
      )}
      {ad.headlines.length > 0 && <p className="mt-1 text-[#37322F]">{ad.headlines.join(' | ')}</p>}
      {ad.bodies.map((b, i) => (
        <p key={i} className="text-muted-foreground line-clamp-3">
          {b}
        </p>
      ))}
      {ad.linkUrl && <p className="text-muted-foreground truncate text-[11px]">{ad.linkUrl}</p>}
    </div>
  )
}

/** One imported Meta ad: its image or video, texts and website link (read-only). */
export function MetaAdCard({ ad }: { ad: MetaImportedAd }): React.JSX.Element {
  return (
    <li className="flex gap-3 rounded-md border border-[rgba(55,50,47,0.1)] p-3">
      <MetaAdMedia ad={ad} />
      <AdText ad={ad} />
    </li>
  )
}
