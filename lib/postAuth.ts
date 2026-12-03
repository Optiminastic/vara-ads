import { accountTypes, ensureAccount } from '@/lib/accounts'
import {
  PORTAL_HOME,
  PORTAL_ONBOARDING,
  type Portal,
  appStartUrl,
  safeNextPath,
  signInUrl,
  signUpUrl,
  validContinue,
} from '@/lib/hosts'
import { bindLoginTarget } from '@/lib/loginTx'

// Where to send a user right after they authenticated on varaads.com for one
// app (`portal`).
//
// 1. The fresh login transaction is bound to that app — it can only ever be
//    redeemed by that app's /auth/authorize, never by the other app.
// 2. Accounts: created automatically only for a brand-new user registering for
//    that portal. An existing user without it goes to the explicit
//    "Create … account" confirmation (the register page); nothing is implicit.

interface PostAuthInput {
  userId: string
  name: string
  portal: Portal
  /** The login transaction this sign-in just created. */
  loginTxId: string
  /** True only for a user created by this very registration. */
  createForNewUser: boolean
  next?: string | null
  continueUrl?: string | null
}

/** A pending /auth/authorize URL, only if it is for this same app. */
function resumeFor(portal: Portal, raw: string | null | undefined): string | null {
  const url = validContinue(raw)
  return url && new URL(url).searchParams.get('client') === portal ? url : null
}

export async function postAuthDestination(input: PostAuthInput): Promise<string> {
  const { portal } = input
  if (!(await bindLoginTarget(input.loginTxId, portal))) return signInUrl(portal, { error: 'session' })

  const owned = await accountTypes(input.userId)
  if (owned[portal]) {
    return resumeFor(portal, input.continueUrl) ?? appStartUrl(portal, safeNextPath(input.next, PORTAL_HOME[portal]))
  }
  if (input.createForNewUser) {
    const created = await ensureAccount(input.userId, portal, input.name)
    return appStartUrl(portal, created ? PORTAL_ONBOARDING[portal] : PORTAL_HOME[portal])
  }
  return signUpUrl(portal)
}
