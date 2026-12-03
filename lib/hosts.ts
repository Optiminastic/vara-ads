// Origins of every Varaads web host. Production sets the NEXT_PUBLIC_*_URL env vars;
// local dev falls back to localhost (central) and dsp./ssp.localhost, which
// browsers resolve to 127.0.0.1 with no setup.
//
//   central  varaads.com       marketing + login/registration + Better Auth identity
//   dsp      dsp.varaads.com   advertiser application
//   ssp      ssp.varaads.com   publisher application
//
// Each NEXT_PUBLIC_* var must be read with a literal `process.env.X` so Next.js
// can inline it into client and middleware bundles.

export type Portal = 'dsp' | 'ssp'

const DEV_PORT = process.env.NEXT_PUBLIC_DEV_PORT || '3000'

function devOrigin(sub: string): string {
  return `http://${sub}.localhost:${DEV_PORT}`
}

export const ORIGINS = {
  central: process.env.NEXT_PUBLIC_MARKETING_URL || `http://localhost:${DEV_PORT}`,
  dsp: process.env.NEXT_PUBLIC_DSP_URL || devOrigin('dsp'),
  ssp: process.env.NEXT_PUBLIC_SSP_URL || devOrigin('ssp'),
} as const

export type HostRole = keyof typeof ORIGINS

export const PORTALS: readonly Portal[] = ['dsp', 'ssp']
export const PORTAL_LABEL: Record<Portal, string> = { dsp: 'Advertiser', ssp: 'Publisher' }

/** Public paths on each application host (the SSP host maps them onto app/ssp/*). */
export const PORTAL_HOME: Record<Portal, string> = { dsp: '/dashboard', ssp: '/dashboard' }
export const PORTAL_ONBOARDING: Record<Portal, string> = { dsp: '/onboarding', ssp: '/onboarding' }

/** The only URLs the central host will ever send a handoff code to. */
export const APP_CALLBACK_URL: Record<Portal, string> = {
  dsp: `${ORIGINS.dsp}/auth/callback`,
  ssp: `${ORIGINS.ssp}/auth/callback`,
}

const AUTHORIZE_PREFIX = `${ORIGINS.central}/auth/authorize?`

export function hostRole(host: string | null): HostRole {
  for (const role of PORTALS) {
    if (host === new URL(ORIGINS[role]).host) return role
  }
  return 'central'
}

export function isPortal(value: unknown): value is Portal {
  return value === 'dsp' || value === 'ssp'
}

/**
 * Accepts only same-site relative paths ("/dashboard?x=1"). Rejects absolute
 * URLs, protocol-relative "//evil.com", backslash tricks and control chars, so
 * a `next` parameter can never become an open redirect.
 */
export function safeNextPath(raw: string | null | undefined, fallback: string): string {
  if (!raw || raw.length > 512) return fallback
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\')) return fallback
  // eslint-disable-next-line no-control-regex -- rejecting control characters is the point
  if (/[\u0000-\u001f\u007f]/.test(raw)) return fallback
  return raw
}

export function parsePortal(raw: string | null | undefined): Portal {
  return isPortal(raw) ? raw : 'dsp'
}

/** Where an application host starts a login handoff for `next`. */
export function appStartUrl(portal: Portal, next: string = PORTAL_HOME[portal]): string {
  const url = new URL('/auth/start', ORIGINS[portal])
  url.searchParams.set('next', next)
  return url.toString()
}

/** A pending `/auth/authorize` URL carried through login, if it is genuine. */
export function validContinue(raw: string | null | undefined): string | null {
  return raw && raw.length <= 2048 && raw.startsWith(AUTHORIZE_PREFIX) ? raw : null
}

function centralUrl(path: string, query: Record<string, string>): string {
  const url = new URL(path, ORIGINS.central)
  for (const [k, v] of Object.entries(query)) if (v) url.searchParams.set(k, v)
  return url.toString()
}

export function signInUrl(portal: Portal, query: Record<string, string> = {}): string {
  return centralUrl(`/${portal}/sign-in`, query)
}

export function signUpUrl(portal: Portal, query: Record<string, string> = {}): string {
  return centralUrl(`/${portal}/sign-up`, query)
}

/**
 * Where a signed-in user without this account type goes: the platform's
 * register page, which (for a signed-in visitor) shows a one-click
 * "Create … account" confirmation instead of the form.
 */
export function addAccountUrl(portal: Portal): string {
  return signUpUrl(portal)
}
