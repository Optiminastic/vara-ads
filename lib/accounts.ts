import { Prisma } from "@prisma/client"
import { type Portal } from "@/lib/hosts"
import { prisma } from "@/lib/prisma"

// DSP (advertiser) and SSP (publisher) accounts of a Varaads user. One user
// (one email) may own both. Accounts are created only by an explicit action
// (registering for that portal, or "Add account" while signed in) — never by
// visiting a page — and an existing account is never modified or replaced.

export interface AccountTypes {
  dsp: boolean
  ssp: boolean
}

export async function accountTypes(userId: string): Promise<AccountTypes> {
  const [advertiser, publisher] = await Promise.all([
    prisma.advertiser.findUnique({ where: { userId }, select: { id: true } }),
    prisma.publisher.findUnique({ where: { userId }, select: { id: true } }),
  ])
  return { dsp: !!advertiser, ssp: !!publisher }
}

function isUniqueViolation(err: unknown): boolean {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002"
}

async function createAdvertiser(userId: string, name: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const advertiser = await tx.advertiser.create({ data: { userId, projectName: name || "My Project" } })
    // Make it the active advertiser only if the user has none yet.
    await tx.user.updateMany({ where: { id: userId, activeAdvertiserId: null }, data: { activeAdvertiserId: advertiser.id } })
  })
}

/**
 * Adds the `portal` account for the user if they don't have one.
 * Returns whether a new account was created.
 */
export async function ensureAccount(userId: string, portal: Portal, name: string): Promise<boolean> {
  const existing = await accountTypes(userId)
  if (existing[portal]) return false
  try {
    if (portal === "dsp") await createAdvertiser(userId, name)
    else await prisma.publisher.create({ data: { userId, siteName: name || "My Site" } })
    return true
  } catch (err) {
    // A concurrent request created it first: that account stands, untouched.
    if (isUniqueViolation(err)) return false
    throw err
  }
}
