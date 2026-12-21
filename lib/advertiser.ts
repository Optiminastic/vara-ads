import { redirect } from 'next/navigation'
import { cache } from 'react'

import type { Advertiser } from '@prisma/client'

import { addAccountUrl } from '@/lib/hosts'
import { prisma } from '@/lib/prisma'
import { getCachedSession } from '@/lib/session'

export interface MyAdvertiser {
  advertiser: Advertiser
  role: string
}

/**
 * Every active advertising account the user may use, oldest first. Only
 * ACTIVE memberships on ACTIVE accounts count, as on the backend.
 */
export const listMyAdvertisers = cache(async (userId: string): Promise<MyAdvertiser[]> => {
  const rows = await prisma.advertiserMember.findMany({
    where: { userId, status: 'ACTIVE', advertiser: { status: 'ACTIVE' } },
    include: { advertiser: true },
    orderBy: [{ advertiser: { createdAt: 'asc' } }, { advertiserId: 'asc' }],
  })
  return rows.map(r => ({ advertiser: r.advertiser, role: r.role }))
})

/** This sign-in's chosen account and the user's default account ids. */
const loadPointers = cache(async (userId: string) => {
  const session = await getCachedSession()
  const [row, user] = await Promise.all([
    session
      ? prisma.session.findUnique({
          where: { id: session.session.id },
          select: { activeAdvertiserId: true },
        })
      : null,
    prisma.user.findUnique({ where: { id: userId }, select: { defaultAdvertiserId: true } }),
  ])
  return { active: row?.activeAdvertiserId ?? null, default: user?.defaultAdvertiserId ?? null }
})

/**
 * The advertising account this sign-in works in: the one chosen in this
 * sign-in, else the user's default, else their oldest account. The same
 * order the backend uses, so pages and API calls agree. Users without any
 * account are sent to the "add account" page; one is never created here.
 */
export const requireAdvertiser = cache(async (userId: string): Promise<Advertiser> => {
  const [mine, pointers] = await Promise.all([listMyAdvertisers(userId), loadPointers(userId)])
  const pick = (id: string | null): Advertiser | undefined =>
    id ? mine.find(m => m.advertiser.id === id)?.advertiser : undefined
  const advertiser = pick(pointers.active) ?? pick(pointers.default) ?? mine[0]?.advertiser
  if (!advertiser) redirect(addAccountUrl('dsp'))
  return advertiser
})

/** The account new sign-ins open, if still usable. */
export async function defaultAdvertiserId(userId: string): Promise<string | null> {
  return (await loadPointers(userId)).default
}
