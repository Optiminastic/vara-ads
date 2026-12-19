import Link from 'next/link'

import { isAdmin } from '@/lib/admin'
import { prisma } from '@/lib/prisma'

interface Props {
  userId: string
}

/** For Varaads admins only: how many ads wait for review, with a link to the queue. */
export async function AdminReviewLink({ userId }: Props): Promise<React.JSX.Element | null> {
  if (!(await isAdmin(userId))) return null
  const pending = await prisma.creative.count({ where: { reviewStatus: 'PENDING_REVIEW' } })
  return (
    <div className="flex items-center justify-between rounded-md border border-[rgba(55,50,47,0.12)] bg-white px-3 py-2 text-[11px] text-[#37322F]">
      <span>
        <span className="text-muted-foreground mr-1.5 text-[9px] tracking-widest uppercase">
          Admin
        </span>
        {pending === 1 ? '1 ad is' : `${pending} ads are`} waiting for review.
      </span>
      <Link href="/dashboard/review" className="font-medium underline underline-offset-2">
        Open review queue
      </Link>
    </div>
  )
}
