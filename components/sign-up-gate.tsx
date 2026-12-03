import type { ReactNode } from 'react'
import { redirect } from 'next/navigation'
import { SignedInAddAccount } from '@/components/signed-in-add-account'
import { accountTypes } from '@/lib/accounts'
import { type Portal, appStartUrl } from '@/lib/hosts'
import { getLoginTx } from '@/lib/loginTx'

interface SignUpGateProps {
  portal: Portal
  children: ReactNode
}

/**
 * Decides what /{dsp,ssp}/sign-up shows:
 *  - no fresh login for THIS app  → the normal registration form (children)
 *  - just signed in, owns it      → straight into that app
 *  - just signed in, doesn't own  → one-click "Create … account" confirmation
 * A login made for the other app is ignored (treated as signed out).
 */
export async function SignUpGate({ portal, children }: SignUpGateProps): Promise<React.JSX.Element> {
  const tx = await getLoginTx()
  if (!tx || tx.session.loginTarget !== portal) return <>{children}</>
  const owned = await accountTypes(tx.user.id)
  if (owned[portal]) redirect(appStartUrl(portal))
  const other: Portal = portal === 'dsp' ? 'ssp' : 'dsp'
  return <SignedInAddAccount portal={portal} email={tx.user.email} ownsOther={owned[other]} />
}
