import type { CreativeReviewStatus } from '@prisma/client'

export const REVIEW_LABELS: Record<CreativeReviewStatus, string> = {
  PENDING_REVIEW: 'Pending review',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
}

export const REVIEW_STYLE: Record<CreativeReviewStatus, string> = {
  PENDING_REVIEW: 'bg-[#FFF7E0] text-[#A16207]',
  APPROVED: 'bg-[#E8F5E9] text-[#15803D]',
  REJECTED: 'bg-[#FDECEC] text-[#B91C1C]',
}

export const REVIEW_TABS: CreativeReviewStatus[] = ['PENDING_REVIEW', 'APPROVED', 'REJECTED']

export function isReviewStatus(v: string | undefined): v is CreativeReviewStatus {
  return v === 'PENDING_REVIEW' || v === 'APPROVED' || v === 'REJECTED'
}

/**
 * Uploaded files are served to their owner at /api/assets/:id/content.
 * Reviewers load them through the admin route instead.
 */
export function reviewerUrl(url: string | null): string {
  if (!url) return ''
  return url.startsWith('/api/assets/') ? url.replace('/api/assets/', '/api/admin/assets/') : url
}
