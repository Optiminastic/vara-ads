import Link from 'next/link'

import { CreativeGallery } from '@/components/ads/components/CreativeGallery'
import { Card, CardContent } from '@/components/ui/card'
import { BoxPlusIcon } from '@/icons'
import type { AdGroupDetail } from '@/lib/adGroupDetail'

type GalleryCreative = AdGroupDetail['campaign']['creatives'][number]

interface AdGroupAdsCardProps {
  title: string
  hint: string
  creatives: GalleryCreative[]
  newAdHref: string
  emptyTitle: string
}

/** One list of ads on the ad group page (audit #23). */
export function AdGroupAdsCard(props: AdGroupAdsCardProps): React.JSX.Element {
  return (
    <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <div className="flex items-center justify-between gap-3 border-b border-[rgba(55,50,47,0.12)] px-3.5 py-2">
        <div className="min-w-0">
          <h3 className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">
            {props.title}
          </h3>
          <p className="text-muted-foreground mt-0.5 text-[11px]">{props.hint}</p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="text-muted-foreground text-[10px] tabular-nums">
            {props.creatives.length}
          </span>
          {props.creatives.length > 0 && (
            <Link
              href={props.newAdHref}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#37322F] hover:underline"
            >
              <BoxPlusIcon className="size-3" aria-hidden />
              New ad
            </Link>
          )}
        </div>
      </div>
      <CardContent className="p-3.5">
        <CreativeGallery
          creatives={props.creatives}
          newAdHref={props.newAdHref}
          emptyTitle={props.emptyTitle}
        />
      </CardContent>
    </Card>
  )
}
