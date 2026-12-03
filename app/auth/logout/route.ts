import { type NextRequest, NextResponse } from 'next/server'
import { revokeAppSession, sessionCookieName, verifiedToken } from '@/lib/appSession'
import { ORIGINS, hostRole, signInUrl } from '@/lib/hosts'

// Application host (dsp./ssp.): normal logout. Ends ONLY this app's session
// in this browser; the other app (and other devices) stay signed in.
export async function POST(req: NextRequest): Promise<NextResponse> {
  const role = hostRole(req.headers.get('host'))
  // CSRF: only same-origin POSTs from the application itself.
  if (role === 'central' || req.headers.get('origin') !== ORIGINS[role]) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  const name = await sessionCookieName()
  const token = await verifiedToken(req.cookies.get(name)?.value)
  if (token) await revokeAppSession(token, role)

  const res = NextResponse.json({ redirectTo: signInUrl(role) }, { headers: { 'Cache-Control': 'no-store' } })
  res.cookies.set(name, '', { path: '/', maxAge: 0 })
  return res
}
