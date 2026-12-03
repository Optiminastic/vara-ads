// User-facing messages for the `?error=` codes the auth routes redirect back with.
// Registration failures are deliberately generic: they never reveal whether an
// email address already has a Varaads account.

const HANDOFF_EXPIRED = 'Your sign-in session expired. Please sign in again.'

const MESSAGES: Record<string, string> = {
  invalid: 'Invalid email or password.',
  failed: "We couldn't create an account with these details. If you already use Varaads, sign in instead.",
  password: 'Password must be at least 8 characters.',
  rate: 'Too many attempts. Please wait a minute and try again.',
  google: 'Google sign-in failed. Please try again.',
  state: HANDOFF_EXPIRED,
  expired: HANDOFF_EXPIRED,
  replayed: HANDOFF_EXPIRED,
  mismatch: HANDOFF_EXPIRED,
  session: HANDOFF_EXPIRED,
}

export function authErrorMessage(code: string | null): string {
  if (!code) return ''
  return MESSAGES[code] ?? 'Something went wrong. Please try again.'
}
