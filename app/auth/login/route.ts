import { type NextRequest, NextResponse } from 'next/server'
import { callAuthApi, copySetCookies, formString, fromCentralForm, sessionTokenFrom, userIdFrom } from '@/lib/authForward'
import { parsePortal, signInUrl } from '@/lib/hosts'
import { loginTxIdByToken } from '@/lib/loginTx'
import { postAuthDestination } from '@/lib/postAuth'

// Central host: email + password login from varaads.com/{dsp,ssp}/sign-in.
// Creates a login transaction bound to the chosen app only; never creates a
// DSP/SSP account (a user without it gets the explicit confirmation page).
export async function POST(req: NextRequest): Promise<NextResponse> {
  if (!fromCentralForm(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const form = await req.formData()
  const portal = parsePortal(formString(form, 'portal'))
  const continueUrl = formString(form, 'continue')
  const next = formString(form, 'next')

  const result = await callAuthApi(req, '/sign-in/email', {
    email: formString(form, 'email'),
    password: formString(form, 'password'),
  })
  const userId = result.ok ? await userIdFrom(result) : null
  const token = result.ok ? await sessionTokenFrom(result) : null
  const loginTxId = token ? await loginTxIdByToken(token) : null
  if (!userId || !loginTxId) {
    const error = result.status === 429 ? 'rate' : 'invalid'
    return NextResponse.redirect(signInUrl(portal, { continue: continueUrl, next, error }), 303)
  }
  const target = await postAuthDestination({
    userId,
    name: '',
    portal,
    loginTxId,
    createForNewUser: false,
    next,
    continueUrl,
  })
  return copySetCookies(result, NextResponse.redirect(target, 303))
}
