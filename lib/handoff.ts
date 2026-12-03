import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { type Portal } from '@/lib/hosts'
import { logger } from '@/lib/logger'
import { prisma } from '@/lib/prisma'

// Authorization-code handoff from varaads.com to dsp./ssp.
//
// - Codes are 256-bit random, stored only as a SHA-256 hash, valid 60 seconds.
// - Each code is bound to the user, the client app (dsp/ssp), its
//   exact callback URL, the app's `state` and a PKCE challenge (the verifier
//   lives in an HttpOnly cookie on the app host).
// - Redemption is ONE atomic UPDATE whose WHERE clause also checks client,
//   state and PKCE. So: a code is used at most once even under parallel
//   requests (row lock: one winner), and a wrong verifier / wrong client
//   never consumes it.
// - A replayed or losing request is simply rejected and logged. It never
//   revokes a session: PKCE + state already make a stolen code useless, and
//   revoking would let anyone holding an old code log a real user out.

const CODE_TTL_MS = 60_000
const USED_MARKER_TTL_MS = 10 * 60 * 1000
const LIVE_PREFIX = 'handoff:'
const USED_PREFIX = 'handoff-used:'
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/
const log = logger.child({ module: 'handoff' })

export interface HandoffGrant {
  userId: string
  client: Portal
  returnTo: string
  state: string
  codeChallenge: string
}

interface RedeemInput {
  code: string
  client: Portal
  state: string
  verifier: string
}

type RedeemResult = { ok: true; grant: HandoffGrant } | { ok: false; reason: 'invalid' | 'replayed' }

/** 32 random bytes, base64url (43 chars). Used for codes, state and PKCE verifiers. */
export function randomToken(): string {
  return randomBytes(32).toString('base64url')
}

export function isToken(value: string | null | undefined): value is string {
  return !!value && TOKEN_PATTERN.test(value)
}

export function sha256(value: string): string {
  return createHash('sha256').update(value).digest('base64url')
}

export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a)
  const bb = Buffer.from(b)
  return ab.length === bb.length && timingSafeEqual(ab, bb)
}

/** Stores a new code. Pass a transaction client to issue it atomically with other writes. */
export async function issueHandoffCode(
  grant: HandoffGrant,
  db: Pick<typeof prisma, 'verification'> = prisma,
): Promise<string> {
  const code = randomToken()
  await db.verification.deleteMany({
    where: { identifier: { startsWith: 'handoff' }, expiresAt: { lt: new Date() } },
  })
  await db.verification.create({
    data: {
      identifier: LIVE_PREFIX + sha256(code),
      value: JSON.stringify(grant),
      expiresAt: new Date(Date.now() + CODE_TTL_MS),
    },
  })
  return code
}

export async function redeemHandoffCode({ code, client, state, verifier }: RedeemInput): Promise<RedeemResult> {
  const hash = sha256(code)
  const rows = await prisma.$queryRaw<{ value: string }[]>`
    UPDATE verification
       SET identifier = ${USED_PREFIX + hash},
           "expiresAt" = (now() AT TIME ZONE 'utc') + make_interval(secs => ${USED_MARKER_TTL_MS / 1000}),
           "updatedAt" = (now() AT TIME ZONE 'utc')
     WHERE identifier = ${LIVE_PREFIX + hash}
       AND "expiresAt" > (now() AT TIME ZONE 'utc')
       AND value::jsonb ->> 'client' = ${client}
       AND value::jsonb ->> 'state' = ${state}
       AND value::jsonb ->> 'codeChallenge' = ${sha256(verifier)}
    RETURNING value`
  const row = rows[0]
  if (row) return { ok: true, grant: JSON.parse(row.value) as HandoffGrant }

  const used = await prisma.verification.count({ where: { identifier: USED_PREFIX + hash } })
  if (used) {
    log.warn({ client }, 'handoff code replay rejected')
    return { ok: false, reason: 'replayed' }
  }
  log.warn({ client }, 'handoff code rejected (unknown, expired or binding mismatch)')
  return { ok: false, reason: 'invalid' }
}
