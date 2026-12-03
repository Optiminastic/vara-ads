import { isToken } from '@/lib/handoff'
import { safeNextPath } from '@/lib/hosts'

// Short-lived, host-only, HttpOnly cookie on the app host that ties a handoff
// to the browser that started it (state = login-CSRF protection, verifier = PKCE).

export const HANDOFF_COOKIE = 'vara_handoff'

export interface HandoffCookie {
  state: string
  verifier: string
  next: string
}

export function encodeHandoffCookie(value: HandoffCookie): string {
  return Buffer.from(JSON.stringify(value)).toString('base64url')
}

export function decodeHandoffCookie(raw: string | undefined): HandoffCookie | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8')) as Partial<HandoffCookie>
    if (!isToken(parsed.state) || !isToken(parsed.verifier)) return null
    return { state: parsed.state, verifier: parsed.verifier, next: safeNextPath(parsed.next, '/dashboard') }
  } catch {
    return null
  }
}
