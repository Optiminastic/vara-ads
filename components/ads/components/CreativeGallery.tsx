import Link from 'next/link'

import type { Creative } from '@prisma/client'

import { AdPreview } from '@/components/ads/components/AdPreview'
import { ReviewStatusBadge } from '@/components/creatives/ReviewStatusBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { BoxPlusIcon, ImageSparkleIcon } from '@/icons'

interface Props {
  creatives: Pick<
    Creative,
    'id' | 'name' | 'format' | 'assetUrl' | 'width' | 'height' | 'reviewStatus'
  >[]
  newAdHref: string
  emptyTitle?: string
}

type GalleryCreative = Props['creatives'][number]

interface EmptyGalleryProps {
  newAdHref: string
  emptyTitle: string
}

function EmptyGallery({ newAdHref, emptyTitle }: EmptyGalleryProps): React.JSX.Element {
  return (
    <div className="rounded-xl border border-dashed border-[rgba(55,50,47,0.18)] bg-white/50 p-10 text-center">
      <div className="mx-auto mb-3 flex size-9 items-center justify-center rounded-full bg-[#F0ECE6]">
        <ImageSparkleIcon className="text-muted-foreground size-4" />
      </div>
      <p className="text-xs font-medium text-[#37322F]">{emptyTitle}</p>
      <p className="text-muted-foreground mt-1 text-[11px]">
        Upload a creative to start serving impressions.
      </p>
      <Button
        asChild
        size="sm"
        className="mt-4 h-8 gap-1.5 rounded-full bg-[#37322F] px-4 text-xs text-[#FAFAF8] hover:bg-[#2A2520]"
      >
        <Link href={newAdHref}>
          <BoxPlusIcon className="size-3" />
          New creative
        </Link>
      </Button>
    </div>
  )
}

interface GalleryCardProps {
  cr: GalleryCreative
}

function GalleryCard({ cr }: GalleryCardProps): React.JSX.Element {
  return (
    <Link
      href={`/dashboard/ads/${cr.id}`}
      className="group block rounded-lg border border-[rgba(55,50,47,0.12)] bg-white p-2 transition-all hover:border-[rgba(55,50,47,0.32)] hover:shadow-[0_4px_12px_-6px_rgba(55,50,47,0.18)]"
    >
      <div className="overflow-hidden rounded-md">
        <AdPreview
          format={cr.format}
          assetUrl={cr.assetUrl}
          name={cr.name}
          width={cr.width}
          height={cr.height}
          compact
        />
      </div>
      <div className="mt-2 flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="truncate text-xs font-medium text-[#37322F] underline-offset-2 group-hover:underline">
            {cr.name}
          </div>
          <div className="text-muted-foreground mt-0.5 flex items-center gap-1.5 text-[10px] tabular-nums">
            {cr.width}×{cr.height}
            <ReviewStatusBadge status={cr.reviewStatus} />
          </div>
        </div>
        <Badge
          variant="outline"
          className="h-4 shrink-0 border-[rgba(55,50,47,0.16)] bg-white/60 px-1.5 text-[9px] tracking-wider text-[#37322F] uppercase"
        >
          {cr.format.toLowerCase()}
        </Badge>
      </div>
    </Link>
  )
}

export function CreativeGallery({
  creatives,
  newAdHref,
  emptyTitle = 'No ads yet',
}: Props): React.JSX.Element {
  if (creatives.length === 0) {
    return <EmptyGallery newAdHref={newAdHref} emptyTitle={emptyTitle} />
  }

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-3">
      {creatives.map(cr => (
        <GalleryCard key={cr.id} cr={cr} />
      ))}
    </div>
  )
}
