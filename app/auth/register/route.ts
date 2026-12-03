import { type NextRequest, NextResponse } from 'next/server'
import { callAuthApi, copySetCookies, formString, fromCentralForm, sessionTokenFrom, userIdFrom } from '@/lib/authForward'
import { parsePortal, signUpUrl } from '@/lib/hosts'
import { loginTxIdByToken } from '@/lib/loginTx'
import { consumeNewUser } from '@/lib/newUser'
import { postAuthDestination } from '@/lib/postAuth'

// Central host: registration from varaads.com/{dsp,ssp}/sign-up.
//
// - New email: create the Varaads user, then the chosen DSP/SSP account.
// - Email already registered + correct password: that authenticates the
//   existing user, but creates NOTHING. They get the explicit
//   "Create … account" confirmation (or go straight in if they already own it).
// - Anything else: one generic message, so an unauthenticated visitor can't
//   tell whether an email is registered.
// Either way the result is a login transaction for this one app only.
export async function POST(req: NextRequest): Promise<NextResponse> {
  if (!fromCentralForm(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const form = await req.formData()
  const portal = parsePortal(formString(form, 'portal'))
  const name = formString(form, 'name').trim()
  const email = formString(form, 'email').trim()
  const password = formString(form, 'password')
  const back = (error: string): NextResponse => NextResponse.redirect(signUpUrl(portal, { error }), 303)
  if (password.length < 8) return back('password')

  let result = await callAuthApi(req, '/sign-up/email', { name, email, password })
  let isNewUser = result.ok
  if (!result.ok && result.status !== 429) {
    // Possibly an existing user: authenticate with the password they entered.
    result = await callAuthApi(req, '/sign-in/email', { email, password })
    isNewUser = false
  }
  if (!result.ok) return back(result.status === 429 ? 'rate' : 'failed')
  const userId = await userIdFrom(result)
  const token = await sessionTokenFrom(result)
  const loginTxId = token ? await loginTxIdByToken(token) : null
  if (!userId || !loginTxId) return back('failed')
  // The marker from Better Auth's create hook is only meant for Google sign-ups.
  const markedNew = await consumeNewUser(userId)

  const target = await postAuthDestination({
    userId,
    name,
    portal,
    loginTxId,
    createForNewUser: isNewUser && markedNew,
  })
  return copySetCookies(result, NextResponse.redirect(target, 303))
}
