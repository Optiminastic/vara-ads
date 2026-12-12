import type { BillingDocument } from '@prisma/client'

import type { BillingProfileInfo } from '@/components/billing/types'
import { prisma } from '@/lib/prisma'

/** The advertiser's billing details, or null if not added yet (audit #40). */
export async function loadBillingProfile(advertiserId: string): Promise<BillingProfileInfo | null> {
  return prisma.billingProfile.findUnique({
    where: { advertiserId },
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

/** One receipt or refund note, only if it belongs to this advertiser. */
export async function loadBillingDocument(
  id: string,
  advertiserId: string,
): Promise<BillingDocument | null> {
  return prisma.billingDocument.findFirst({ where: { id, advertiserId } })
}
