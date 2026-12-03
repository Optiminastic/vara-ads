import { type NextRequest, NextResponse } from 'next/server'
import { callAuthApi, copySetCookies } from '@/lib/authForward'
import { ORIGINS, parsePortal, safeNextPath, signInUrl, signUpUrl, validContinue } from '@/lib/hosts'

// Central host: start Google sign-in as a top-level navigation, so Better
// Auth's OAuth state cookie is first-party on varaads.com. Google always
// returns to /auth/continue, which decides (server-side) whether to create an
// account, ask for confirmation, or go straight to the app. Return URLs are
// built here from validated values, never taken verbatim from the query.
export async function GET(req: NextRequest): Promise<NextResponse> {
  const params = req.nextUrl.searchParams
  const portal = parsePortal(params.get('portal'))
  const intent = params.get('intent') === 'register' ? 'register' : 'login'
  const errorUrl = (intent === 'register' ? signUpUrl : signInUrl)(portal, { error: 'google' })

  const resume = new URL('/auth/continue', ORIGINS.central)
  resume.searchParams.set('portal', portal)
  resume.searchParams.set('intent', intent)
  const next = safeNextPath(params.get('next'), '')
  if (next) resume.searchParams.set('next', next)
  const continueUrl = validContinue(params.get('continue'))
  if (continueUrl) resume.searchParams.set('continue', continueUrl)

  const result = await callAuthApi(req, '/sign-in/social', {
    provider: 'google',
    callbackURL: resume.toString(),
    newUserCallbackURL: resume.toString(),
    errorCallbackURL: errorUrl,
    disableRedirect: true,
  })
  const data = result.ok ? ((await result.json()) as { url?: string }) : {}
  if (!data.url) return NextResponse.redirect(errorUrl, 303)
  return copySetCookies(result, NextResponse.redirect(data.url, 303))
}
