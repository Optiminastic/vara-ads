import { type NextRequest, NextResponse } from 'next/server'
import { HANDOFF_COOKIE, encodeHandoffCookie } from '@/lib/handoffCookie'
import { randomToken, sha256 } from '@/lib/handoff'
import { APP_CALLBACK_URL, ORIGINS, PORTAL_HOME, hostRole, safeNextPath } from '@/lib/hosts'

// Application host (dsp./ssp.): begin a login handoff. Creates `state` + a
// PKCE verifier, keeps them in a short-lived host-only HttpOnly cookie, and
// sends the browser to varaads.com/auth/authorize.
export function GET(req: NextRequest): NextResponse {
  const client = hostRole(req.headers.get('host'))
  if (client === 'central') return new NextResponse('Not found', { status: 404 })
  const next = safeNextPath(req.nextUrl.searchParams.get('next'), PORTAL_HOME[client])
  const state = randomToken()
  const verifier = randomToken()

  const authorize = new URL('/auth/authorize', ORIGINS.central)
  authorize.searchParams.set('client', client)
  authorize.searchParams.set('return_to', APP_CALLBACK_URL[client])
  authorize.searchParams.set('state', state)
  authorize.searchParams.set('code_challenge', sha256(verifier))

  const res = NextResponse.redirect(authorize, 303)
  res.cookies.set(HANDOFF_COOKIE, encodeHandoffCookie({ state, verifier, next }), {
    httpOnly: true,
    secure: ORIGINS[client].startsWith('https://'),
    sameSite: 'lax',
    path: '/auth/callback',
    maxAge: 600,
  })
  res.headers.set('Cache-Control', 'no-store')
  return res
}
