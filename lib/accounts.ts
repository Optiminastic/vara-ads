import { Prisma } from '@prisma/client'

import { type Portal } from '@/lib/hosts'
import { prisma } from '@/lib/prisma'

// DSP (advertiser) and SSP (publisher) accounts of a Varaads user. One user
// (one email) may own both, and may own many DSP advertising accounts; this
// file only creates the FIRST one at sign-up (more come from the sidebar). Accounts are created only by an explicit action
// (registering for that portal, or "Add account" while signed in) — never by
// visiting a page — and an existing account is never modified or replaced.

export interface AccountTypes {
  dsp: boolean
  ssp: boolean
}

export async function accountTypes(userId: string): Promise<AccountTypes> {
  const [advertiser, publisher] = await Promise.all([
    prisma.advertiserMember.findFirst({
      where: { userId, status: 'ACTIVE', advertiser: { status: 'ACTIVE' } },
      select: { id: true },
    }),
    prisma.publisher.findUnique({ where: { userId }, select: { id: true } }),
  ])
  return { dsp: !!advertiser, ssp: !!publisher }
}

function isUniqueViolation(err: unknown): boolean {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002'
}

/**
 * The user's first advertising account: the account, their OWNER membership,
 * their wallet (only if they have none) and their default account. A per-user
 * lock makes two simultaneous sign-ups create one account, not two.
 */
async function createFirstAdvertiser(userId: string, name: string): Promise<boolean> {
  return prisma.$transaction(async tx => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`dsp-first-account:${userId}`}))`
    const owned = await tx.advertiserMember.count({ where: { userId } })
    if (owned > 0) return false
    const advertiser = await tx.advertiser.create({
      data: { userId, projectName: name || 'My Project' },
    })
    await tx.advertiserMember.create({
      data: { id: `mem_${advertiser.id}`, advertiserId: advertiser.id, userId, role: 'OWNER' },
    })
    await tx.wallet.upsert({
      where: { userId_currency: { userId, currency: 'INR' } },
      create: { userId, currency: 'INR' },
      update: {},
    })
    await tx.user.updateMany({
      where: { id: userId, defaultAdvertiserId: null },
      data: { defaultAdvertiserId: advertiser.id },
    })
    return true
  })
}

/**
 * Adds the `portal` account for the user if they don't have one.
 * Returns whether a new account was created.
 */
export async function ensureAccount(
  userId: string,
  portal: Portal,
  name: string,
): Promise<boolean> {
  const existing = await accountTypes(userId)
  if (existing[portal]) return false
  try {
    if (portal === 'dsp') return await createFirstAdvertiser(userId, name)
    await prisma.publisher.create({ data: { userId, siteName: name || 'My Site' } })
    return true
  } catch (err) {
    // A concurrent request created it first: that account stands, untouched.
    if (isUniqueViolation(err)) return false
    throw err
  }
}
