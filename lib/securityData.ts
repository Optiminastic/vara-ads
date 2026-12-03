import { accountTypes, type AccountTypes } from '@/lib/accounts'
import { appSessionCounts } from '@/lib/appSession'
import { type Portal } from '@/lib/hosts'
import { prisma } from '@/lib/prisma'
import { RECENT_AUTH_MS } from '@/lib/sessionPolicy'

export interface SecurityData {
  methods: string[]
  workspaces: AccountTypes
  sessions: Record<Portal, number>
}

/** What the Access & security pages show for a user (read-only). */
export async function loadSecurityData(userId: string): Promise<SecurityData> {
  const [methods, workspaces, sessions] = await Promise.all([
    prisma.account.findMany({ where: { userId }, select: { providerId: true }, distinct: ['providerId'] }),
    accountTypes(userId),
    appSessionCounts(userId),
  ])
  return { methods: methods.map((m) => m.providerId), workspaces, sessions }
}

/** True if this app session was created recently enough for sensitive actions. */
export function isRecentLogin(createdAt: Date): boolean {
  return Date.now() - createdAt.getTime() <= RECENT_AUTH_MS
}
