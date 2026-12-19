import type { Creative } from '@prisma/client'

import { CircleCheckIcon, HourglassStartIcon, TriangleWarningIcon } from '@/icons'

interface Props {
  creative: Pick<Creative, 'reviewStatus' | 'reviewedAt' | 'rejectionReason'>
}

function day(d: Date | null): string {
  return d ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''
}

/** What the review means for the advertiser, and why an ad was rejected (audit #29). */
export function ReviewNotice({ creative }: Props): React.JSX.Element {
  if (creative.reviewStatus === 'APPROVED') {
    return (
      <div className="flex items-start gap-2 rounded-md border border-[#BBE5C4] bg-[#F1FAF3] px-3 py-2 text-[11px] text-[#166534]">
        <CircleCheckIcon className="mt-px size-3.5 shrink-0" />
        <span>
          Approved on {day(creative.reviewedAt)}. It can serve while its campaign is active.
        </span>
      </div>
    )
  }
  if (creative.reviewStatus === 'REJECTED') {
    return (
      <div className="space-y-1 rounded-md border border-[#F5C2C2] bg-[#FEF4F4] px-3 py-2 text-[11px] text-[#991B1B]">
        <p className="flex items-center gap-2 font-medium">
          <TriangleWarningIcon className="size-3.5 shrink-0" />
          Rejected on {day(creative.reviewedAt)}. This ad won&apos;t serve.
        </p>
        <p>Reason: {creative.rejectionReason}</p>
        <p className="text-[#991B1B]/80">
          Fix the issue and add it again as a new creative; it will be reviewed again.
        </p>
      </div>
    )
  }
  return (
    <div className="flex items-start gap-2 rounded-md border border-[#F3DFA8] bg-[#FFFBEF] px-3 py-2 text-[11px] text-[#854D0E]">
      <HourglassStartIcon className="mt-px size-3.5 shrink-0" />
      <span>
        Pending review. Varaads checks every ad before it can serve; the result will show here.
      </span>
    </div>
  )
}
