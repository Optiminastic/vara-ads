import { type NextRequest, NextResponse } from 'next/server'
import { ensureAccount } from '@/lib/accounts'
import { fromCentralForm } from '@/lib/authForward'
import { PORTAL_HOME, PORTAL_ONBOARDING, appStartUrl, isPortal, signInUrl, signUpUrl } from '@/lib/hosts'
import { loginTxFrom } from '@/lib/loginTx'
import { allowRequest, clientIp } from '@/lib/rateLimit'

// Central host: the user explicitly confirmed "Create … account".
// Requires a fresh login transaction made for THIS app (proof of identity, and
// of intent for this app only) and a same-origin POST (CSRF). Only inserts the
// missing account; existing accounts are untouched. The login transaction is
// then redeemed by that app's /auth/authorize as usual.
export async function POST(req: NextRequest): Promise<NextResponse> {
  if (!fromCentralForm(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const form = await req.formData()
  const type = form.get('type')
  if (!isPortal(type)) return NextResponse.json({ error: 'Invalid account type' }, { status: 400 })

  const tx = await loginTxFrom(req.headers)
  if (!tx || tx.session.loginTarget !== type) return NextResponse.redirect(signInUrl(type), 303)
  if (!(await allowRequest(`account-add:${clientIp(req)}`, { max: 10, windowSec: 60 }))) {
    return NextResponse.redirect(signUpUrl(type, { error: 'rate' }), 303)
  }

  const created = await ensureAccount(tx.user.id, type, tx.user.name)
  return NextResponse.redirect(appStartUrl(type, created ? PORTAL_ONBOARDING[type] : PORTAL_HOME[type]), 303)
}
