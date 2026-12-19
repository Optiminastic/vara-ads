import type { Prisma } from '@prisma/client'

export const REVIEW_INCLUDE = {
  campaign: { select: { name: true, advertiser: { select: { projectName: true } } } },
} satisfies Prisma.CreativeInclude

export type ReviewItem = Prisma.CreativeGetPayload<{ include: typeof REVIEW_INCLUDE }>
