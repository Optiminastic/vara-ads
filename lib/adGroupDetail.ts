import type { Prisma } from '@prisma/client'

import { prisma } from '@/lib/prisma'

const AD_GROUP_INCLUDE = {
  campaign: {
    select: {
      id: true,
      name: true,
      creatives: {
        select: {
          id: true,
          adGroupId: true,
          name: true,
          format: true,
          assetUrl: true,
          width: true,
          height: true,
          reviewStatus: true,
        },
        orderBy: { createdAt: 'desc' },
      },
      linkedCreatives: {
        select: {
          creative: {
            select: {
              id: true,
              adGroupId: true,
              name: true,
              format: true,
              assetUrl: true,
              width: true,
              height: true,
              reviewStatus: true,
            },
          },
        },
      },
    },
  },
  targeting: true,
  audience: { select: { id: true, name: true } },
} satisfies Prisma.AdGroupInclude

export type AdGroupDetail = Prisma.AdGroupGetPayload<{ include: typeof AD_GROUP_INCLUDE }>

/** The advertiser's ad group with its campaign creatives, targeting and audience. */
export async function loadAdGroupDetail(
  id: string,
  advertiserId: string,
): Promise<AdGroupDetail | null> {
  return prisma.adGroup.findFirst({
    where: { id, campaign: { advertiserId } },
    include: AD_GROUP_INCLUDE,
  })
}
