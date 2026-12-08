import { type NextRequest, NextResponse } from 'next/server'

import { revokeAllSessions, sessionCookieName } from '@/lib/appSession'
import { auth } from '@/lib/auth'
import { ORIGINS, hostRole, signInUrl } from '@/lib/hosts'
import { allowRequest } from '@/lib/rateLimit'
import { RECENT_AUTH_MS } from '@/lib/sessionPolicy'

// Application host (dsp./ssp.): "Sign out of all apps and devices".
// Deliberately separate from normal logout, and protected:
//  - same-origin POST from the confirmation page (CSRF),
//  - a valid app session for THIS host,
//  - recent authentication: that session must be <= 15 minutes old;
//    otherwise the user is sent to sign in to this app again first,
//  - rate limited per user.
// Then every session of the user is deleted: DSP, SSP, pending logins, all devices.

const CONFIRM_PATH = {
  dsp: '/dashboard/settings/security/sign-out-everywhere',
  ssp: '/dashboard/account/sign-out-everywhere',
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const role = hostRole(req.headers.get('host'))
  if (role === 'central' || req.headers.get('origin') !== ORIGINS[role]) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  const session = await auth.api.getSession({ headers: req.headers })
  if (
    !session ||
    session.session.sessionType !== 'app' ||
    session.session.activeWorkspace !== role
  ) {
    return NextResponse.redirect(signInUrl(role), 303)
  }
  if (Date.now() - session.session.createdAt.getTime() > RECENT_AUTH_MS) {
    return NextResponse.redirect(new URL(`${CONFIRM_PATH[role]}?reauth=1`, ORIGINS[role]), 303)
  }
  if (!(await allowRequest(`logout-all:${session.user.id}`, { max: 5, windowSec: 3600 }))) {
    return NextResponse.redirect(new URL(`${CONFIRM_PATH[role]}?error=rate`, ORIGINS[role]), 303)
  }

  await revokeAllSessions(session.user.id)
  const res = NextResponse.redirect(signInUrl(role), 303)
  res.cookies.set(await sessionCookieName(), '', { path: '/', maxAge: 0 })
  return res
}
