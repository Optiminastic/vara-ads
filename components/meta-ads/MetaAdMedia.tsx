import { type MetaVideo, durationLabel } from '@/lib/importedSettings'

import type { MetaImportedAd } from './importedTypes'

// Meta-hosted previews. Images are downloaded into Varaads only when a
// campaign is copied; videos never are.

function Picture({ src, className }: { src: string; className: string }): React.JSX.Element {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" className={className} loading="lazy" referrerPolicy="no-referrer" />
}

/** "Video: Moon reel (0:15)". */
export function videoName(video: MetaVideo | null): string {
  const length = video ? durationLabel(video.seconds) : null
  return `${video?.title ?? 'Untitled video'}${length ? ` (${length})` : ''}`
}

function VideoPreview({
  video,
  poster,
}: {
  video: MetaVideo
  poster: string | null
}): React.JSX.Element {
  if (video.url) {
    return (
      <video
        src={video.url}
        poster={video.thumbUrl ?? poster ?? undefined}
        controls
        preload="none"
        className="w-44 shrink-0 rounded bg-black"
      />
    )
  }
  const still = video.thumbUrl ?? poster
  return still ? (
    <Picture src={still} className="w-44 shrink-0 rounded object-contain" />
  ) : (
    <div className="text-muted-foreground flex h-24 w-44 shrink-0 items-center justify-center rounded bg-[#F2EFEA] text-[11px]">
      Video on Meta
    </div>
  )
}

/** The ad's image, video or carousel images. */
export function MetaAdMedia({ ad }: { ad: MetaImportedAd }): React.JSX.Element | null {
  if (ad.kind === 'VIDEO' && ad.video) return <VideoPreview video={ad.video} poster={ad.imageUrl} />
  const pictures =
    ad.kind === 'CAROUSEL' ? ad.cards.flatMap(c => (c.imageUrl ? [c.imageUrl] : [])) : []
  if (pictures.length > 0) {
    return (
      <div className="flex max-w-[50%] shrink-0 gap-1 overflow-x-auto">
        {pictures.map((src, i) => (
          <Picture
            key={`${src}-${i}`}
            src={src}
            className="size-16 shrink-0 rounded object-contain"
          />
        ))}
      </div>
    )
  }
  return ad.imageUrl ? (
    <Picture src={ad.imageUrl} className="size-16 shrink-0 rounded object-contain" />
  ) : null
}
