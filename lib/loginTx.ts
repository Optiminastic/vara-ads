import { cache } from 'react'
import { headers } from 'next/headers'
import { auth, type Session } from '@/lib/auth'
import { type Portal } from '@/lib/hosts'
import { prisma } from '@/lib/prisma'
import { LOGIN_TX_TTL_SEC } from '@/lib/sessionPolicy'

// Login transactions (varaads.com only).
//
// A Better Auth sign-in (password or Google) creates a session row with
// sessionType 'login'. It is NOT a login to anything: it only proves "this
// person authenticated a moment ago". Right after sign-in it is bound to one
// app (loginTarget, set once), and /auth/authorize consumes it — deleting the
// row — to issue that app's one-time code. It can never be used for the other
// app, never reaches the apps or the Rust API, and dies after 10 minutes.

function cutoff(): Date {
  return new Date(Date.now() - LOGIN_TX_TTL_SEC * 1000)
}

/** The fresh login transaction on this request (central host), or null. */
export async function loginTxFrom(h: Headers): Promise<Session | null> {
  const session = await auth.api.getSession({ headers: h })
  if (!session || session.session.sessionType !== 'login') return null
  return session.session.createdAt > cutoff() ? session : null
}

/** Same, for the current server-component request. */
export const getLoginTx = cache(async (): Promise<Session | null> => loginTxFrom(await headers()))

/** The login transaction id behind a Better Auth session token (from a sign-in response). */
export async function loginTxIdByToken(token: string): Promise<string | null> {
  const row = await prisma.session.findFirst({
    where: { token, sessionType: 'login', createdAt: { gt: cutoff() } },
    select: { id: true },
  })
  return row?.id ?? null
}

/**
 * Binds a fresh login transaction to the app it was made for. The target can
 * be set once only; binding again to the same app is a no-op, a different
 * app is refused.
 */
export async function bindLoginTarget(id: string, portal: Portal): Promise<boolean> {
  const { count } = await prisma.session.updateMany({
    where: { id, sessionType: 'login', loginTarget: null, createdAt: { gt: cutoff() } },
    data: { loginTarget: portal },
  })
  if (count === 1) return true
  const row = await prisma.session.findUnique({ where: { id }, select: { sessionType: true, loginTarget: true } })
  return row?.sessionType === 'login' && row.loginTarget === portal
}

/**
 * Uses up a login transaction for `portal`: deletes it if — and only if — it
 * is a fresh login bound to that app. Exactly one caller can win.
 */
export async function consumeLoginTx(
  db: Pick<typeof prisma, 'session'>,
  id: string,
  portal: Portal,
): Promise<boolean> {
  const { count } = await db.session.deleteMany({
    where: { id, sessionType: 'login', loginTarget: portal, createdAt: { gt: cutoff() } },
  })
  return count === 1
}
