import { type NextRequest, NextResponse } from 'next/server'

import { ORIGINS, type Portal, hostRole } from '@/lib/hosts'

// One deployment serves every Varaads web host; this routes by hostname.
//   central  varaads.com      marketing, /login, /register, /{dsp,ssp}/sign-in|up,
//                             /account/add*, Better Auth login transactions (+ /auth/*)
//   dsp      dsp.varaads.com  advertiser app: /dashboard/**, /onboarding
//   ssp      ssp.varaads.com  publisher app: /dashboard/**, /onboarding
//                             (served from app/ssp/* via rewrite)
// Credentials are only accepted on the central host: /api/auth is 404 on the
// application hosts, and only the OAuth callback is exposed on central.
// This file is NOT an auth boundary: it only checks that a session cookie is
// present to decide whether to start a login. Every page and the Rust API
// validate the session (type, workspace, expiry) themselves.

const CENTRAL_AUTH_ROUTES = new Set([
  '/auth/authorize',
  '/auth/login',
  '/auth/register',
  '/auth/social',
  '/auth/continue',
])
// Set (never trusted from the client: always overwritten here) for app/auth/to-central.
const CENTRAL_PATH_HEADER = 'x-vara-central-path'
const APP_AUTH_ROUTES = new Set([
  '/auth/start',
  '/auth/callback',
  '/auth/logout',
  '/auth/logout-all',
  '/auth/to-central',
])
const SESSION_COOKIES = ['better-auth.session_token', '__Secure-better-auth.session_token']
// Header the ad server uses for server-to-server calls; never accepted from browsers.
const INTERNAL_TOKEN_HEADER = 'x-internal-token'

// Google won't accept dsp.localhost as an OAuth redirect, so local Google Ads tests
// register http://localhost:3002/...; that reply is forwarded to the DSP host, where
// the advertiser's session lives. (Production registers dsp.varaads.com directly.)
const GOOGLE_ADS_CALLBACK = '/api/integrations/google-ads/callback'

const isUnder = (path: string, prefix: string): boolean =>
  path === prefix || path.startsWith(`${prefix}/`)

function redirectTo(origin: string, path: string, req: NextRequest): NextResponse {
  return NextResponse.redirect(new URL(`${path}${req.nextUrl.search}`, origin), 307)
}

function rewriteTo(path: string, req: NextRequest): NextResponse {
  const url = req.nextUrl.clone()
  url.pathname = path
  return NextResponse.rewrite(url)
}

function notFound(): NextResponse {
  return new NextResponse('Not found', { status: 404 })
}

/** Proxied backend calls: strip the internal service header so a browser can't even try it. */
function passApi(req: NextRequest): NextResponse {
  const headers = new Headers(req.headers)
  headers.delete(INTERNAL_TOKEN_HEADER)
  return NextResponse.next({ request: { headers } })
}

function routeCentral(req: NextRequest, path: string): NextResponse {
  if (path.startsWith('/api/auth/callback/')) return NextResponse.next()
  if (isUnder(path, '/api/auth')) return notFound()
  if (isUnder(path, '/api')) return passApi(req)
  if (isUnder(path, '/auth'))
    return CENTRAL_AUTH_ROUTES.has(path) ? NextResponse.next() : notFound()
  // Old single-host app URLs → the application hosts.
  if (isUnder(path, '/ssp/dashboard')) return redirectTo(ORIGINS.ssp, path.slice(4), req)
  if (path === '/ssp/onboarding') return redirectTo(ORIGINS.ssp, '/onboarding', req)
  if (isUnder(path, '/dashboard') || path === '/onboarding')
    return redirectTo(ORIGINS.dsp, path, req)
  return NextResponse.next()
}

/** No session cookie at all on an app page: start a login that returns to this exact page. */
function needsLogin(req: NextRequest): NextResponse | null {
  if (SESSION_COOKIES.some(name => req.cookies.has(name))) return null
  const start = new URL('/auth/start', req.nextUrl.origin)
  start.searchParams.set('next', `${req.nextUrl.pathname}${req.nextUrl.search}`)
  return NextResponse.redirect(start, 307)
}

/** /api and /auth on an app host; null for everything else. */
function routeAppSystem(req: NextRequest, path: string): NextResponse | null {
  if (isUnder(path, '/api/auth')) return notFound()
  if (isUnder(path, '/api')) return passApi(req)
  if (isUnder(path, '/auth')) return APP_AUTH_ROUTES.has(path) ? NextResponse.next() : notFound()
  return null
}

/** Fixed redirects on an app host; null for everything else. */
function appRedirect(req: NextRequest, path: string): NextResponse | null {
  if (path === '/') return NextResponse.redirect(new URL('/dashboard', req.nextUrl.origin), 307)
  // Page guards redirect here when the session is gone: restart the handoff.
  if (path === '/dsp/sign-in' || path === '/ssp/sign-in') {
    return NextResponse.redirect(new URL('/auth/start', req.nextUrl.origin), 307)
  }
  return null
}

function routeApp(req: NextRequest, path: string, portal: Portal): NextResponse {
  const early = routeAppSystem(req, path) ?? appRedirect(req, path)
  if (early) return early
  // Old /ssp/... app URLs → the clean path on the SSP host.
  if (isUnder(path, '/ssp/dashboard') || path === '/ssp/onboarding')
    return redirectTo(ORIGINS.ssp, path.slice(4), req)
  if (isUnder(path, '/dashboard') || path === '/onboarding') {
    return (
      needsLogin(req) ?? (portal === 'ssp' ? rewriteTo(`/ssp${path}`, req) : NextResponse.next())
    )
  }
  return toCentral(req, path)
}

/** Marketing and account pages live on the central host (via a route handler: see app/auth/to-central). */
function toCentral(req: NextRequest, path: string): NextResponse {
  const url = req.nextUrl.clone()
  url.pathname = '/auth/to-central'
  url.search = ''
  const headers = new Headers(req.headers)
  headers.set(CENTRAL_PATH_HEADER, `${path}${req.nextUrl.search}`)
  return NextResponse.rewrite(url, { request: { headers } })
}

export function middleware(req: NextRequest): NextResponse {
  const path = req.nextUrl.pathname
  const role = hostRole(req.headers.get('host'))
  if (role === 'central' && path === GOOGLE_ADS_CALLBACK) return redirectTo(ORIGINS.dsp, path, req)
  return role === 'central' ? routeCentral(req, path) : routeApp(req, path, role)
}

export const config = {
  // Everything except Next internals and static files.
  matcher: ['/((?!_next/|favicon|.*\\.(?:png|jpg|jpeg|svg|gif|webp|ico|txt|xml|woff2?)$).*)'],
}
