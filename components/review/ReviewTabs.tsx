import Link from 'next/link'

import type { CreativeReviewStatus } from '@prisma/client'

import { REVIEW_LABELS, REVIEW_TABS } from '@/lib/creativeReview'

interface Props {
  current: CreativeReviewStatus
  counts: Record<CreativeReviewStatus, number>
}

/** Pending / Approved / Rejected tabs of the review queue. */
export function ReviewTabs({ current, counts }: Props): React.JSX.Element {
  return (
    <nav className="flex gap-1" aria-label="Review status">
      {REVIEW_TABS.map(s => (
        <Link
          key={s}
          href={`/dashboard/review?status=${s}`}
          aria-current={s === current ? 'page' : undefined}
          className={`rounded-full px-3 py-1 text-[11px] font-medium ${
            s === current
              ? 'bg-[#37322F] text-[#FAFAF8]'
              : 'text-muted-foreground hover:bg-[rgba(55,50,47,0.06)]'
          }`}
        >
          {REVIEW_LABELS[s]} · {counts[s]}
        </Link>
      ))}
    </nav>
  )
}
