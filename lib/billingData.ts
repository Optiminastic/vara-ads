import type { BillingDocument } from '@prisma/client'

import type { BillingProfileInfo } from '@/components/billing/types'
import { prisma } from '@/lib/prisma'

/** The user's billing details (one set for their shared wallet), or null. */
export async function loadBillingProfile(userId: string): Promise<BillingProfileInfo | null> {
  return prisma.billingProfile.findUnique({
    where: { userId },
    select: {
      legalName: true,
      gstin: true,
      addressLine1: true,
      addressLine2: true,
      city: true,
      state: true,
      postalCode: true,
      country: true,
    },
  })
}

/** One receipt or refund note, only if it belongs to this user. */
export async function loadBillingDocument(
  id: string,
  userId: string,
): Promise<BillingDocument | null> {
  return prisma.billingDocument.findFirst({ where: { id, userId } })
}

export interface AccountSpendRow {
  advertiserId: string
  name: string
  activeCampaigns: number
  heldMicros: number
  spentMicros: number
}

/**
 * Money from the user's shared wallet per advertising account they own:
 * held now for active campaigns, and spent in total.
 */
export async function loadSpendByAccount(userId: string): Promise<AccountSpendRow[]> {
  const [accounts, sums, active] = await Promise.all([
    prisma.advertiser.findMany({
      where: { userId },
      select: { id: true, projectName: true },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.campaign.groupBy({
      by: ['advertiserId'],
      where: { advertiser: { userId } },
      _sum: { reservedMicros: true, spentMicros: true },
    }),
    prisma.campaign.groupBy({
      by: ['advertiserId'],
      where: { advertiser: { userId }, status: 'ACTIVE' },
      _count: { _all: true },
    }),
  ])
  return accounts.map(a => {
    const s = sums.find(x => x.advertiserId === a.id)
    return {
      advertiserId: a.id,
      name: a.projectName,
      activeCampaigns: active.find(x => x.advertiserId === a.id)?._count._all ?? 0,
      heldMicros: Number(s?._sum.reservedMicros ?? 0),
      spentMicros: Number(s?._sum.spentMicros ?? 0),
    }
  })
}
