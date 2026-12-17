import { enumLabel } from './format'
import type { ImportedAd } from './importedTypes'

const CAN_COPY = new Set(['IMAGE_AD', 'RESPONSIVE_DISPLAY_AD'])

/** One imported Google ad: its texts, landing page and image (read-only). */
export function ImportedAdCard({ ad }: { ad: ImportedAd }): React.JSX.Element {
  return (
    <li className="flex gap-3 rounded-md border border-[rgba(55,50,47,0.1)] p-3">
      {ad.imageUrl && (
        // Google-hosted preview; the copy itself downloads the image into Varaads.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={ad.imageUrl}
          alt=""
          className="size-16 shrink-0 rounded object-contain"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      )}
      <div className="min-w-0 text-xs">
        <p className="font-medium text-[#37322F]">{ad.name ?? enumLabel(ad.type)}</p>
        <p className="text-muted-foreground text-[11px]">
          {enumLabel(ad.type)} · {enumLabel(ad.status)}
          {CAN_COPY.has(ad.type) ? '' : ' · not copied to Varaads'}
        </p>
        {ad.headlines.length > 0 && (
          <p className="mt-1 text-[#37322F]">{ad.headlines.join(' | ')}</p>
        )}
        {ad.descriptions.length > 0 && (
          <p className="text-muted-foreground">{ad.descriptions.join(' ')}</p>
        )}
        {ad.finalUrls[0] && (
          <p className="text-muted-foreground truncate text-[11px]">{ad.finalUrls[0]}</p>
        )}
      </div>
    </li>
  )
}
