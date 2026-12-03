import { betterAuth } from 'better-auth'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { ORIGINS } from '@/lib/hosts'
import { LOGIN_TX_TTL_SEC } from '@/lib/sessionPolicy'
import { markNewUser } from '@/lib/newUser'
import { prisma } from '@/lib/prisma'

// Central Varaads identity on varaads.com. Credentials are only ever posted to
// the central host; its cookie is host-only (no crossSubDomainCookies).
//
// Every session Better Auth creates is a short LOGIN TRANSACTION
// (sessionType 'login' is the column default): it proves "this person just
// signed in, for this one app" and is consumed by /auth/authorize. The DSP and
// SSP apps each hold their own independent APP session, created only by
// /auth/callback (lib/appSession.ts). Nothing here is shared between the apps.
export const auth = betterAuth({
  baseURL: ORIGINS.central,
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),
  emailAndPassword: {
    enabled: true,
    // Email verification / password reset are deferred until an email service
    // is chosen; enabling them later is `requireEmailVerification`,
    // `emailVerification.sendVerificationEmail` and `sendResetPassword` here.
    requireEmailVerification: false,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      prompt: 'select_account',
    },
  },
  account: {
    // Google may attach to an existing same-email user only when Google reports
    // the address as verified. Google is deliberately NOT a trusted provider
    // (trusted providers link even unverified emails).
    accountLinking: { enabled: true, trustedProviders: [] },
  },
  user: {
    additionalFields: {
      // Admin flag for payout operations; enforced by the Rust API. Never
      // settable through sign-up (input: false).
      role: { type: 'string', required: false, input: false, defaultValue: 'user' },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Lets /auth/continue recognise a user created by *this* Google sign-in.
        after: async (user) => {
          await markNewUser(user.id)
        },
      },
    },
  },
  session: {
    // Login transactions only (app sessions set their own expiry explicitly).
    expiresIn: LOGIN_TX_TTL_SEC,
    // Fixed expiry for every session: never silently extended.
    disableSessionRefresh: true,
    // No cookie cache: every check hits the DB, so a revoked session (logout)
    // stops working immediately instead of up to 5 minutes later.
    cookieCache: { enabled: false },
    // None of these can be set by a client request (input: false).
    additionalFields: {
      sessionType: { type: 'string', required: false, input: false, defaultValue: 'login' },
      loginTarget: { type: 'string', required: false, input: false },
      activeWorkspace: { type: 'string', required: false, input: false },
    },
  },
  rateLimit: {
    enabled: true,
    storage: 'database',
    customRules: {
      '/sign-in/email': { window: 60, max: 10 },
      '/sign-up/email': { window: 60, max: 5 },
    },
  },
  trustedOrigins: [ORIGINS.central],
})

export type Session = typeof auth.$Infer.Session
