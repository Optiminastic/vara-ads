import { type NextRequest, NextResponse } from 'next/server'
import { ORIGINS, safeNextPath } from '@/lib/hosts'

// Application host: send a non-app path (marketing, account pages) to the
// central host. Done in a route handler rather than middleware because Next.js
// rewrites middleware redirects aimed at a "localhost" origin into relative
// ones (which would loop in local dev). The destination origin is fixed to
// the central host, so this can't be used as an open redirect.
export function GET(req: NextRequest): NextResponse {
  const path = safeNextPath(req.headers.get('x-vara-central-path'), '/')
  return NextResponse.redirect(new URL(path, ORIGINS.central), 307)
}
