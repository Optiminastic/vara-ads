import { type NextRequest, NextResponse } from 'next/server'
import { accountTypes } from '@/lib/accounts'
import { sessionCookieName } from '@/lib/appSession'
import { isToken, issueHandoffCode } from '@/lib/handoff'
import { APP_CALLBACK_URL, ORIGINS, type Portal, addAccountUrl, isPortal, signInUrl } from '@/lib/hosts'
import { consumeLoginTx, loginTxFrom } from '@/lib/loginTx'
import { prisma } from '@/lib/prisma'
import { allowRequest, clientIp } from '@/lib/rateLimit'

// Central host: an application (dsp./ssp.) asks for a login.
//
// A code is issued ONLY for a fresh login transaction bound to exactly this
// client (loginTarget === client). A DSP session, an SSP session, or a login
// made for the other app never count — so logging into one app can never
// silently log you into the other. In one DB transaction the login
// transaction is deleted (single use, one winner) and the one-time code
// (bound to user, client, exact callback, state, PKCE) is stored.

const NO_STORE = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' }
const LAST_PORTAL_COOKIE = 'vara_last_portal'

function badRequest(message: string, status = 400): NextResponse {
  return new NextResponse(message, { status, headers: { ...NO_STORE, 'Content-Type': 'text/plain' } })
}

function redirect(url: string | URL): NextResponse {
  return NextResponse.redirect(url, { status: 303, headers: NO_STORE })
}

interface IssueInput {
  txId: string
  userId: string
  client: Portal
  returnTo: string
  state: string
  codeChallenge: string
}

/** Consume the login transaction and issue the code atomically; null if someone else used it first. */
async function exchange({ txId, ...grant }: IssueInput): Promise<string | null> {
  return prisma.$transaction(async (db) => {
    if (!(await consumeLoginTx(db, txId, grant.client))) return null
    return issueHandoffCode(grant, db)
  })
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  const params = req.nextUrl.searchParams
  const client = params.get('client')
  const returnTo = params.get('return_to')
  const state = params.get('state')
  const codeChallenge = params.get('code_challenge')
  if (!isPortal(client) || returnTo !== APP_CALLBACK_URL[client]) return badRequest('Invalid client or return_to')
  if (!isToken(state) || !isToken(codeChallenge)) return badRequest('Invalid state or code_challenge')
  if (!(await allowRequest(`authorize:${clientIp(req)}`, { max: 60, windowSec: 60 }))) {
    return badRequest('Too many requests', 429)
  }

  const signIn = (): NextResponse =>
    redirect(signInUrl(client, { continue: `${ORIGINS.central}/auth/authorize?${params.toString()}` }))
  const tx = await loginTxFrom(req.headers)
  if (!tx || tx.session.loginTarget !== client) return signIn()
  if (!(await accountTypes(tx.user.id))[client]) return redirect(addAccountUrl(client))

  const code = await exchange({ txId: tx.session.id, userId: tx.user.id, client, returnTo, state, codeChallenge })
  if (!code) return signIn()

  const target = new URL(returnTo)
  target.searchParams.set('code', code)
  target.searchParams.set('state', state)
  const res = redirect(target)
  // The login transaction is spent: drop its cookie. Remember the app only as
  // a preference for pre-selecting the DSP/SSP switch (never grants access).
  res.cookies.set(await sessionCookieName(), '', { path: '/', maxAge: 0 })
  res.cookies.set(LAST_PORTAL_COOKIE, client, { path: '/', httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 365 })
  return res
}
