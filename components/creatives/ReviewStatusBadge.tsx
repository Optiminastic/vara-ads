import type { CreativeReviewStatus } from '@prisma/client'

import { REVIEW_LABELS, REVIEW_STYLE } from '@/lib/creativeReview'

interface Props {
  status: CreativeReviewStatus
}

/** Pending review / Approved / Rejected (audit #29). */
export function ReviewStatusBadge({ status }: Props): React.JSX.Element {
  return (
    <span
      className={`inline-flex items-center rounded-full px-1.5 py-px text-[9px] font-medium tracking-wider whitespace-nowrap uppercase ${REVIEW_STYLE[status]}`}
    >
      {REVIEW_LABELS[status]}
    </span>
  )
}
