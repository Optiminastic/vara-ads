import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'

import type { CreativeReviewStatus } from '@prisma/client'

import { ReviewCard } from '@/components/review/ReviewCard'
import { ReviewTabs } from '@/components/review/ReviewTabs'
import { REVIEW_INCLUDE, type ReviewItem } from '@/components/review/types'
import { isAdmin } from '@/lib/admin'
import { isReviewStatus } from '@/lib/creativeReview'
import { prisma } from '@/lib/prisma'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Ad review' }

interface PageProps {
  searchParams: Promise<{ status?: string }>
}

const QUEUE_LIMIT = 200

async function loadQueue(status: CreativeReviewStatus): Promise<ReviewItem[]> {
  return prisma.creative.findMany({
    where: { reviewStatus: status },
    include: REVIEW_INCLUDE,
    // Oldest pending first; decided ads newest decision first.
    orderBy: status === 'PENDING_REVIEW' ? { createdAt: 'asc' } : { reviewedAt: 'desc' },
    take: QUEUE_LIMIT,
  })
}

async function loadCounts(): Promise<Record<CreativeReviewStatus, number>> {
  const rows = await prisma.creative.groupBy({ by: ['reviewStatus'], _count: { _all: true } })
  const counts: Record<CreativeReviewStatus, number> = {
    PENDING_REVIEW: 0,
    APPROVED: 0,
    REJECTED: 0,
  }
  for (const r of rows) counts[r.reviewStatus] = r._count._all
  return counts
}

/** Varaads admins approve or reject ads before they serve (audit #29). */
export default async function ReviewPage({ searchParams }: PageProps): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  // Hidden from everyone else; the backend enforces the role on every decision.
  if (!(await isAdmin(session.user.id))) notFound()

  const raw = (await searchParams).status
  const status: CreativeReviewStatus = isReviewStatus(raw) ? raw : 'PENDING_REVIEW'
  const [items, counts] = await Promise.all([loadQueue(status), loadCounts()])

  return (
    <div className="flex flex-col gap-3 p-3">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[rgba(55,50,47,0.12)] pb-3">
        <div>
          <h1 className="font-instrument-serif text-[26px] leading-none text-[#37322F] italic">
            Ad review
          </h1>
          <p className="text-muted-foreground mt-1.5 text-[11px]">
            Only approved ads may serve. Rejected ads show your reason to the advertiser.
          </p>
        </div>
        <ReviewTabs current={status} counts={counts} />
      </div>
      {items.length === 0 ? (
        <p className="text-muted-foreground py-12 text-center text-xs">Nothing here.</p>
      ) : (
        items.map(item => <ReviewCard key={item.id} item={item} />)
      )}
    </div>
  )
}
