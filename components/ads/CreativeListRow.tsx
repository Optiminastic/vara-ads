import Link from 'next/link'

import type { CreativeFormat } from '@prisma/client'

import { AdPreview } from '@/components/ads/components/AdPreview'
import { StatusBadge } from '@/components/campaigns/components/StatusBadge'
import type { ListedCreative } from '@/lib/adsList'

const FORMAT_STYLE: Record<CreativeFormat, string> = {
  BANNER: 'bg-[#EAF1FF] text-[#1E40AF]',
  HTML5: 'bg-[#E3F2EF] text-[#0F766E]',
  VIDEO: 'bg-[#FFF7E0] text-[#A16207]',
  NATIVE: 'bg-[#E8F5E9] text-[#15803D]',
}

interface Props {
  creative: ListedCreative
  /** Extra badges shown after the format chip. */
  badge?: React.ReactNode
}

function Thumb({ creative: cr }: Props): React.JSX.Element {
  return (
    <Link
      href={`/dashboard/ads/${cr.id}`}
      aria-hidden
      tabIndex={-1}
      className="group/preview w-24 shrink-0"
    >
      <div className="transition-transform group-hover/preview:scale-[1.02]">
        <AdPreview
          format={cr.format}
          assetUrl={cr.assetUrl}
          name={cr.name}
          width={cr.width}
          height={cr.height}
          compact
        />
      </div>
    </Link>
  )
}

/** Campaign, ad group (when it has one) and campaign status under the ad's name. */
function RowMeta({ creative: cr }: Props): React.JSX.Element {
  return (
    <div className="mt-0.5 flex items-center gap-2">
      <Link
        href={`/dashboard/campaigns/${cr.campaign.id}`}
        className="text-muted-foreground truncate text-[11px] hover:text-[#37322F] hover:underline"
      >
        {cr.campaign.name}
      </Link>
      {cr.adGroup && (
        <>
          <span className="text-muted-foreground text-[11px]">·</span>
          <Link
            href={`/dashboard/ad-groups/${cr.adGroup.id}`}
            className="text-muted-foreground truncate text-[11px] hover:text-[#37322F] hover:underline"
          >
            {cr.adGroup.name}
          </Link>
        </>
      )}
      <span className="text-muted-foreground text-[11px]">·</span>
      <StatusBadge status={cr.campaign.status} />
    </div>
  )
}

/** One row of the Ads list: preview, name, format, campaign, ad group and size. */
export function CreativeListRow({ creative: cr, badge }: Props): React.JSX.Element {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5 transition-colors hover:bg-[rgba(55,50,47,0.02)]">
      <Thumb creative={cr} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/dashboard/ads/${cr.id}`}
            className="truncate text-xs font-medium text-[#37322F] hover:underline"
          >
            {cr.name}
          </Link>
          <span
            className={`inline-flex items-center rounded-full px-1.5 py-px text-[9px] font-medium tracking-wider uppercase ${FORMAT_STYLE[cr.format]}`}
          >
            {cr.format.toLowerCase()}
          </span>
          {badge}
        </div>
        <RowMeta creative={cr} />
      </div>
      <div className="text-muted-foreground shrink-0 text-[10px] tabular-nums">
        {cr.width}×{cr.height}
      </div>
    </div>
  )
}
