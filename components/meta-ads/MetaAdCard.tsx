import { enumLabel } from '@/components/google-ads/format'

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
      {ad.headlines.length > 0 && <p className="mt-1 text-[#37322F]">{ad.headlines.join(' | ')}</p>}
      {ad.bodies.length > 0 && <p className="text-muted-foreground line-clamp-3">{ad.bodies[0]}</p>}
      {ad.linkUrl && <p className="text-muted-foreground truncate text-[11px]">{ad.linkUrl}</p>}
    </div>
  )
}

/** One imported Meta ad: its texts, website link and image (read-only). */
export function MetaAdCard({ ad }: { ad: MetaImportedAd }): React.JSX.Element {
  const picture = ad.imageUrl ?? ad.cards.find(c => c.imageUrl)?.imageUrl ?? null
  return (
    <li className="flex gap-3 rounded-md border border-[rgba(55,50,47,0.1)] p-3">
      {picture && (
        // Meta-hosted preview; the copy itself downloads the image into Varaads.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={picture}
          alt=""
          className="size-16 shrink-0 rounded object-contain"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      )}
      <AdText ad={ad} />
    </li>
  )
}
