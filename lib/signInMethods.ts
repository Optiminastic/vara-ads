const LABELS: Record<string, string> = { credential: 'Email & password', google: 'Google' }

/** Display name of one Better Auth provider id (audit #38: one source for every screen). */
export function signInMethodLabel(providerId: string): string {
  return LABELS[providerId] ?? providerId
}

/** All of a user's sign-in methods as one line, e.g. "Email & password, Google". */
export function signInMethodsLabel(providerIds: string[]): string {
  if (providerIds.length === 0) return '—'
  return [...providerIds].sort().map(signInMethodLabel).join(', ')
}
