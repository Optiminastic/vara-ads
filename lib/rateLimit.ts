import { randomUUID } from 'node:crypto'
import { type NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

// Fixed-window rate limiter for our own auth routes (Better Auth limits its
// sign-in/sign-up endpoints itself). Shares Better Auth's `rateLimit` table
// under a `vara:` key prefix; one atomic upsert per hit, so it holds across
// serverless instances.

interface LimitRule {
  max: number
  windowSec: number
}

/** Client IP. On Vercel `x-forwarded-for` is set by the platform, not the client. */
export function clientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return forwarded || req.headers.get('x-real-ip') || 'unknown'
}

/** Records one hit for `key`; returns false once the window's limit is exceeded. */
export async function allowRequest(key: string, rule: LimitRule): Promise<boolean> {
  const now = BigInt(Date.now())
  const windowStart = now - BigInt(rule.windowSec * 1000)
  const rows = await prisma.$queryRaw<{ count: number }[]>`
    INSERT INTO "rateLimit" (id, key, count, "lastRequest")
    VALUES (${randomUUID()}, ${`vara:${key}`}, 1, ${now})
    ON CONFLICT (key) DO UPDATE SET
      count = CASE WHEN "rateLimit"."lastRequest" < ${windowStart} THEN 1 ELSE "rateLimit".count + 1 END,
      "lastRequest" = CASE WHEN "rateLimit"."lastRequest" < ${windowStart} THEN ${now} ELSE "rateLimit"."lastRequest" END
    RETURNING count`
  return (rows[0]?.count ?? 0) <= rule.max
}
