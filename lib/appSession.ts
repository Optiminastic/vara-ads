import { createHmac } from 'node:crypto'
import { auth } from '@/lib/auth'
import { safeEqual } from '@/lib/handoff'
import { type Portal } from '@/lib/hosts'
import { logger } from '@/lib/logger'
import { prisma } from '@/lib/prisma'
import { APP_SESSION_TTL_MS } from '@/lib/sessionPolicy'

// Application sessions (dsp./ssp.). Each is an independent session row
// (sessionType 'app') bound to one workspace, with its own host-only cookie,
// its own 7-day absolute expiry and its own logout. Nothing links a DSP
// session to an SSP session, so ending one never affects the other.
//
// The cookie uses Better Auth's exact name and format
// (token + "." + base64 HMAC-SHA256(secret, token)), so `auth.api.getSession`
// and the Rust backend verify it like any other session.

const log = logger.child({ module: 'app-session' })

interface CreateAppSessionInput {
  userId: string
  workspace: Portal
  userAgent: string | null
  ipAddress: string
}

interface SessionCookie {
  name: string
  value: string
  options: { httpOnly: boolean; secure: boolean; sameSite: 'lax'; path: string; expires: Date }
}

export async function createAppSession(input: CreateAppSessionInput): Promise<{ token: string; expiresAt: Date }> {
  const ctx = await auth.$context
  const session = await ctx.internalAdapter.createSession(
    input.userId,
    false,
    {
      sessionType: 'app',
      activeWorkspace: input.workspace,
      expiresAt: new Date(Date.now() + APP_SESSION_TTL_MS),
      userAgent: input.userAgent ?? '',
      ipAddress: input.ipAddress,
    },
    true,
  )
  return { token: session.token, expiresAt: session.expiresAt }
}

function sign(token: string, secret: string): string {
  return createHmac('sha256', secret).update(token).digest('base64')
}

/** Cookie for an app session. Next.js URL-encodes the value, as Better Auth does. */
export async function appSessionCookie(token: string, expiresAt: Date): Promise<SessionCookie> {
  const ctx = await auth.$context
  const cookie = ctx.authCookies.sessionToken
  return {
    name: cookie.name,
    value: `${token}.${sign(token, ctx.secret)}`,
    options: { httpOnly: true, secure: !!cookie.attributes.secure, sameSite: 'lax', path: '/', expires: expiresAt },
  }
}

export async function sessionCookieName(): Promise<string> {
  const ctx = await auth.$context
  return ctx.authCookies.sessionToken.name
}

/** The verified session token from a raw (already URL-decoded) cookie value, or null. */
export async function verifiedToken(raw: string | undefined): Promise<string | null> {
  if (!raw) return null
  const dot = raw.lastIndexOf('.')
  if (dot <= 0) return null
  const token = raw.slice(0, dot)
  const ctx = await auth.$context
  return safeEqual(raw.slice(dot + 1), sign(token, ctx.secret)) ? token : null
}

/** Normal logout: ends only this app session (never the other app's). */
export async function revokeAppSession(token: string, workspace: Portal): Promise<void> {
  await prisma.session.deleteMany({ where: { token, sessionType: 'app', activeWorkspace: workspace } })
}

/** "Sign out of all apps and devices": every session of the user, of every type. */
export async function revokeAllSessions(userId: string): Promise<number> {
  const { count } = await prisma.session.deleteMany({ where: { userId } })
  log.info({ userId, count }, 'global sign-out')
  return count
}

/**
 * Housekeeping after a login. Only ever removes rows that can no longer be
 * used (expired, or legacy/login rows past their life); deletes cannot
 * cascade (FK is ON DELETE SET NULL), so valid app sessions are never touched.
 */
export async function cleanupSessions(userId: string): Promise<void> {
  const now = new Date()
  await prisma.session.deleteMany({ where: { userId, expiresAt: { lt: now } } })
  const stale = await prisma.session.findMany({
    where: { sessionType: { in: ['login', 'legacy'] }, expiresAt: { lt: now } },
    select: { id: true },
    take: 500,
  })
  if (stale.length) await prisma.session.deleteMany({ where: { id: { in: stale.map((s) => s.id) } } })
}

/** Live app sessions of a user per workspace (for the security page). */
export async function appSessionCounts(userId: string): Promise<Record<Portal, number>> {
  const rows = await prisma.session.groupBy({
    by: ['activeWorkspace'],
    where: { userId, sessionType: 'app', expiresAt: { gt: new Date() } },
    _count: { _all: true },
  })
  const counts: Record<Portal, number> = { dsp: 0, ssp: 0 }
  for (const r of rows) if (r.activeWorkspace === 'dsp' || r.activeWorkspace === 'ssp') counts[r.activeWorkspace] = r._count._all
  return counts
}
