import { PlayIcon } from '@/icons'

import type { LibraryAsset } from './types'

interface AssetThumbProps {
  asset: Pick<LibraryAsset, 'kind' | 'fileUrl' | 'name'>
  className?: string
}

/** Small square preview of an image, GIF or the first frame of a video. */
export function AssetThumb({ asset, className = 'size-12' }: AssetThumbProps): React.JSX.Element {
  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-md border border-[rgba(55,50,47,0.12)] bg-[#F0ECE6] ${className}`}
    >
      {asset.kind === 'video' ? (
        <>
          <video
            src={`${asset.fileUrl}#t=0.1`}
            muted
            playsInline
            preload="metadata"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <span className="absolute inset-0 flex items-center justify-center bg-black/15">
            <PlayIcon className="size-3.5 text-white drop-shadow" />
          </span>
        </>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={asset.fileUrl}
          alt={asset.name}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-contain"
        />
      )}
    </div>
  )
}
