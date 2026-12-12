import { type AccountTypes, accountTypes } from '@/lib/accounts'
import { appSessionCounts } from '@/lib/appSession'
import { type Portal } from '@/lib/hosts'
import { prisma } from '@/lib/prisma'
import { RECENT_AUTH_MS } from '@/lib/sessionPolicy'

export interface SecurityData {
  methods: string[]
  workspaces: AccountTypes
  sessions: Record<Portal, number>
}

/** Provider ids the user can sign in with ("credential", "google"). The one source for every screen. */
export async function loadSignInMethods(userId: string): Promise<string[]> {
  const rows = await prisma.account.findMany({
    where: { userId },
    select: { providerId: true },
    distinct: ['providerId'],
  })
  return rows.map(m => m.providerId)
}

/** What the Access & security pages show for a user (read-only). */
export async function loadSecurityData(userId: string): Promise<SecurityData> {
  const [methods, workspaces, sessions] = await Promise.all([
    loadSignInMethods(userId),
    accountTypes(userId),
    appSessionCounts(userId),
  ])
  return { methods, workspaces, sessions }
}

/** True if this app session was created recently enough for sensitive actions. */
export function isRecentLogin(createdAt: Date): boolean {
  return Date.now() - createdAt.getTime() <= RECENT_AUTH_MS
}
