import { AdPreview } from '@/components/ads/components/AdPreview'
import { ReviewStatusBadge } from '@/components/creatives/ReviewStatusBadge'
import { reviewerUrl } from '@/lib/creativeReview'
import { FORMAT_LABELS } from '@/lib/creatives'
import { safeHref } from '@/lib/safeUrl'

import { ReviewActions } from './ReviewActions'
import { ReviewNativeText } from './ReviewNativeText'
import type { ReviewItem } from './types'

interface Props {
  item: ReviewItem
}

interface RowProps {
  label: string
  children: React.ReactNode
}

function Row({ label, children }: RowProps): React.JSX.Element {
  return (
    <div className="min-w-0">
      <div className="text-muted-foreground text-[9px] tracking-widest uppercase">{label}</div>
      <div className="mt-0.5 truncate text-[11px] text-[#37322F]">{children}</div>
    </div>
  )
}

function when(d: Date): string {
  return d.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function ClickUrl({ url }: { url: string }): React.JSX.Element {
  const href = safeHref(url)
  return (
    <div className="col-span-2">
      <Row label="Click URL">
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2"
          >
            {url}
          </a>
        ) : (
          url
        )}
      </Row>
    </div>
  )
}

function ReviewDetails({ item }: Props): React.JSX.Element {
  return (
    <>
      <div className="col-span-2 flex items-center gap-2">
        <span className="truncate text-xs font-medium text-[#37322F]">{item.name}</span>
        <ReviewStatusBadge status={item.reviewStatus} />
      </div>
      <Row label="Advertiser">{item.campaign.advertiser.projectName}</Row>
      <Row label="Campaign">{item.campaign.name}</Row>
      <Row label="Format">
        {FORMAT_LABELS[item.format]} · {item.width}×{item.height}
      </Row>
      <Row label="Submitted">{when(item.createdAt)}</Row>
      <ClickUrl url={item.clickUrl} />
    </>
  )
}

/** One ad in the review queue: preview, where it leads, who made it, and the decision buttons. */
export function ReviewCard({ item }: Props): React.JSX.Element {
  return (
    <div className="grid gap-4 rounded-lg border border-[rgba(55,50,47,0.12)] bg-white p-3 md:grid-cols-[minmax(0,280px)_1fr]">
      <AdPreview
        format={item.format}
        assetUrl={reviewerUrl(item.assetUrl)}
        name={item.name}
        width={item.width}
        height={item.height}
      />
      <div className="grid grid-cols-2 content-start gap-2">
        <ReviewDetails item={item} />
        <ReviewNativeText item={item} />
        {item.reviewStatus === 'REJECTED' && (
          <p className="col-span-2 text-[11px] text-[#B91C1C]">
            Reason given: {item.rejectionReason}
          </p>
        )}
        <div className="col-span-2">
          <ReviewActions creativeId={item.id} status={item.reviewStatus} />
        </div>
      </div>
    </div>
  )
}
