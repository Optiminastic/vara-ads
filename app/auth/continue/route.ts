import { type NextRequest, NextResponse } from 'next/server'
import { parsePortal, signInUrl } from '@/lib/hosts'
import { loginTxFrom } from '@/lib/loginTx'
import { consumeNewUser } from '@/lib/newUser'
import { postAuthDestination } from '@/lib/postAuth'

// Central host: where Google sign-in lands. Google itself is the
// authentication, so no password is ever needed. The Google login was started
// by a click on one app's sign-in page (`portal`), and the login transaction
// it produced is bound to that app only.
//
// - A user created by this very Google sign-up (one-time marker written by
//   Better Auth's user-create hook) gets the chosen DSP/SSP account.
// - Anyone else is never given an account implicitly: they go to their app,
//   or to the explicit "Create … account" confirmation.
const NO_STORE = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' }

export async function GET(req: NextRequest): Promise<NextResponse> {
  const params = req.nextUrl.searchParams
  const portal = parsePortal(params.get('portal'))
  const tx = await loginTxFrom(req.headers)
  if (!tx) return NextResponse.redirect(signInUrl(portal, { error: 'google' }), { status: 303, headers: NO_STORE })

  const isNewUser = await consumeNewUser(tx.user.id)
  const target = await postAuthDestination({
    userId: tx.user.id,
    name: tx.user.name,
    portal,
    loginTxId: tx.session.id,
    createForNewUser: isNewUser && params.get('intent') === 'register',
    next: params.get('next'),
    continueUrl: params.get('continue'),
  })
  return NextResponse.redirect(target, { status: 303, headers: NO_STORE })
}
