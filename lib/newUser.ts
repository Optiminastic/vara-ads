import { prisma } from '@/lib/prisma'

// Marks a user as "created during this sign-in" for a few minutes, so the
// Google continuation step can tell a brand-new registration (create the
// chosen DSP/SSP account) from an existing user (ask for explicit
// confirmation). The marker can't be set from outside: only Better Auth's
// user-create hook writes it, and it is consumed once.

const MARKER_TTL_MS = 10 * 60 * 1000
const PREFIX = 'newuser:'

export async function markNewUser(userId: string): Promise<void> {
  await prisma.verification.create({
    data: { identifier: PREFIX + userId, value: '1', expiresAt: new Date(Date.now() + MARKER_TTL_MS) },
  })
}

/** True exactly once, if the user was created within the last few minutes. */
export async function consumeNewUser(userId: string): Promise<boolean> {
  const { count } = await prisma.verification.deleteMany({
    where: { identifier: PREFIX + userId, expiresAt: { gt: new Date() } },
  })
  await prisma.verification.deleteMany({ where: { identifier: PREFIX + userId } })
  return count > 0
}
