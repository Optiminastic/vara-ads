// Session lifetimes and types, shared by the central host, the app hosts and
// (by convention) the Rust API. See prisma/schema.prisma `Session`.

export type SessionType = 'login' | 'app' | 'legacy'

/** A login transaction must be used within this many seconds of sign-in. */
export const LOGIN_TX_TTL_SEC = 10 * 60

/** Absolute lifetime of a DSP or SSP application session. */
export const APP_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000

/** "Sign out of all apps and devices" needs a login at most this old. */
export const RECENT_AUTH_MS = 15 * 60 * 1000
