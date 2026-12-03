import { type NextRequest, NextResponse } from 'next/server'
import {
  appSessionCookie,
  cleanupSessions,
  createAppSession,
  revokeAppSession,
  sessionCookieName,
  verifiedToken,
} from '@/lib/appSession'
import { isToken, redeemHandoffCode, safeEqual } from '@/lib/handoff'
import { HANDOFF_COOKIE, decodeHandoffCookie } from '@/lib/handoffCookie'
import { APP_CALLBACK_URL, ORIGINS, type Portal, hostRole, signInUrl } from '@/lib/hosts'
import { clientIp } from '@/lib/rateLimit'

// Application host (dsp./ssp.): redeem the one-time code and create this
// app's own independent session (sessionType 'app', bound to this workspace,
// 7-day expiry). It has no link to any other session.

const NO_STORE = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' }

function fail(client: Portal, reason: string): NextResponse {
  const res = NextResponse.redirect(signInUrl(client, { error: reason }), { status: 303, headers: NO_STORE })
  res.cookies.set(HANDOFF_COOKIE, '', { path: '/auth/callback', maxAge: 0 })
  return res
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  const client = hostRole(req.headers.get('host'))
  if (client === 'central') return new NextResponse('Not found', { status: 404 })
  const code = req.nextUrl.searchParams.get('code')
  const state = req.nextUrl.searchParams.get('state')
  const pending = decodeHandoffCookie(req.cookies.get(HANDOFF_COOKIE)?.value)
  // State must match the cookie set by /auth/start in *this* browser: a code
  // injected by someone else (login CSRF / session fixation) fails here.
  if (!pending || !isToken(code) || !isToken(state) || !safeEqual(pending.state, state)) return fail(client, 'state')

  // Atomic, single-use; client, state and PKCE verifier are checked inside it.
  const redeemed = await redeemHandoffCode({ code, client, state, verifier: pending.verifier })
  if (!redeemed.ok) return fail(client, redeemed.reason === 'replayed' ? 'replayed' : 'expired')
  const { grant } = redeemed
  if (grant.returnTo !== APP_CALLBACK_URL[client]) return fail(client, 'mismatch')

  // A fresh login replaces this browser's previous session on THIS app only.
  const name = await sessionCookieName()
  const previous = await verifiedToken(req.cookies.get(name)?.value)
  if (previous) await revokeAppSession(previous, client)
  const appSession = await createAppSession({
    userId: grant.userId,
    workspace: client,
    userAgent: req.headers.get('user-agent'),
    ipAddress: clientIp(req),
  })
  await cleanupSessions(grant.userId)

  const cookie = await appSessionCookie(appSession.token, appSession.expiresAt)
  const res = NextResponse.redirect(new URL(pending.next, ORIGINS[client]), { status: 303, headers: NO_STORE })
  res.cookies.set(cookie.name, cookie.value, cookie.options)
  res.cookies.set(HANDOFF_COOKIE, '', { path: '/auth/callback', maxAge: 0 })
  return res
}
