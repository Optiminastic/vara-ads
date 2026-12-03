import { type NextRequest, type NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { ORIGINS } from '@/lib/hosts'

// The sign-in/sign-up pages on varaads.com submit as normal same-origin POSTs
// to our /auth/* routes. These helpers run the request through Better Auth's
// own HTTP handler in-process, so its input validation, password hashing and
// rate limiter all still apply, and then copy the resulting session cookie
// onto our redirect response.

const FORWARDED_HEADERS = ['user-agent', 'x-forwarded-for', 'x-real-ip', 'cookie']

/** CSRF: state-changing POSTs must come from a page on the central host itself. */
export function fromCentralForm(req: NextRequest): boolean {
  return req.headers.get('origin') === ORIGINS.central
}

export async function callAuthApi(req: NextRequest, path: string, body: unknown): Promise<Response> {
  const headers = new Headers({ 'content-type': 'application/json', origin: ORIGINS.central })
  for (const name of FORWARDED_HEADERS) {
    const value = req.headers.get(name)
    if (value) headers.set(name, value)
  }
  return auth.handler(
    new Request(`${ORIGINS.central}/api/auth${path}`, { method: 'POST', headers, body: JSON.stringify(body) }),
  )
}

interface AuthUserResponse {
  token?: string
  user?: { id?: string }
}

/** The user id from a successful Better Auth sign-in/sign-up response. */
export async function userIdFrom(res: Response): Promise<string | null> {
  const body = (await res.clone().json().catch(() => null)) as AuthUserResponse | null
  return typeof body?.user?.id === 'string' ? body.user.id : null
}

/** The new session token from a successful Better Auth sign-in/sign-up response. */
export async function sessionTokenFrom(res: Response): Promise<string | null> {
  const body = (await res.clone().json().catch(() => null)) as AuthUserResponse | null
  return typeof body?.token === 'string' ? body.token : null
}

export function copySetCookies(from: Response, to: NextResponse): NextResponse {
  for (const cookie of from.headers.getSetCookie()) to.headers.append('set-cookie', cookie)
  return to
}

export function formString(form: FormData, key: string): string {
  const value = form.get(key)
  return typeof value === 'string' ? value : ''
}
