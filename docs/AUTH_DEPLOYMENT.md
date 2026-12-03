# Varaads authentication — deployment guide

This guide was prepared for review. **Nothing here has been applied to live DNS,
Vercel or Fly.** Each step needs explicit approval before anyone runs it.

## 1. Architecture in one minute

| Host | Served by | Role |
|---|---|---|
| `varaads.com` | Vercel (this Next.js app) | Marketing, `/login`, `/register`, `/{dsp,ssp}/sign-in\|sign-up`, `/account/add*`, Better Auth (central identity, login transactions only) |
| `www.varaads.com` | Vercel | Redirects to `varaads.com` (one cookie host) |
| `dsp.varaads.com` | Vercel (same project) | Advertiser app: `/dashboard/**`, `/onboarding` |
| `ssp.varaads.com` | Vercel (same project) | Publisher app: `/dashboard/**`, `/onboarding` |
| `api.varaads.com` | Fly.io (`vara-be`, Rust) | API; browsers reach it through each host's `/api/*` proxy |

- **One deployment serves all three web hosts.** `middleware.ts` routes requests by hostname.
- **DSP and SSP have independent sessions.** Logging into one never logs you into the other; logging out of one never logs you out of the other.
- **Login flow (per app).**
  1. Signing in on `varaads.com/{dsp,ssp}/sign-in` (password or Google) creates a **login transaction**: a session row with `sessionType = 'login'`, bound once to that one app (`loginTarget`), valid 10 minutes, host-only cookie on `varaads.com`.
  2. That app's handoff (`/auth/start` → `varaads.com/auth/authorize` → `/auth/callback`) consumes it: authorize deletes the login transaction and issues a one-time code in one DB transaction. The code is protected by state, PKCE, a 60-second single use, and an exact callback allow-list.
  3. The callback creates an independent **app session** (`sessionType = 'app'`, `activeWorkspace = dsp|ssp`, 7-day absolute expiry, no parent) with its own host-only cookie.
- **Validation.** Next.js app pages and the Rust API accept only `app` sessions for their own workspace. Login transactions and `legacy` rows are refused everywhere. A DB CHECK constraint (`session_type_check`) makes invalid combinations impossible.
- **Logout.** Normal logout deletes only that app's session in that browser. "Sign out of all apps and devices" (Access & security page in each app) deletes every session of the user; it needs a same-origin POST and a login at most 15 minutes old.

## 2. DNS records (to add at your DNS provider, after approval)

**Don't invent targets.** Copy the exact values that Vercel and Fly show when the domains are added.

| Name | Type | Target |
|---|---|---|
| `varaads.com` (apex) | A / ALIAS | The value Vercel shows under Project → Settings → Domains |
| `www` | CNAME | The value Vercel shows (typically its `cname` target) |
| `dsp` | CNAME | The value Vercel shows |
| `ssp` | CNAME | The value Vercel shows |
| `api` | A + AAAA (or CNAME) | The values printed by `fly certs add api.varaads.com -a vara-be` |

**Steps:**
1. **Vercel:** add `varaads.com`, `www.varaads.com`, `dsp.varaads.com` and `ssp.varaads.com` to the **same** project. Set `www` to "Redirect to varaads.com" (308).
2. **Fly:** run `fly certs add api.varaads.com -a vara-be`, add the records it prints, then check with `fly certs show api.varaads.com`.
3. **No wildcard or parent-domain cookies are needed.** Don't set `crossSubDomainCookies`.

## 3. Environment variables

### Vercel (Next.js), Production

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_MARKETING_URL` | `https://varaads.com` |
| `NEXT_PUBLIC_DSP_URL` | `https://dsp.varaads.com` |
| `NEXT_PUBLIC_SSP_URL` | `https://ssp.varaads.com` |
| `BETTER_AUTH_URL` | `https://varaads.com` |
| `BETTER_AUTH_SECRET` | Long random value, **identical to Fly's** |
| `DATABASE_URL` / `DIRECT_URL` | Production Postgres |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth client |
| `BACKEND_URL` | `https://api.varaads.com` (server-side proxy target) |

**Remove these if present:**
- `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_AUTH_URL` (old design).
- `INTERNAL_API_TOKEN`: it must **never** be set in Vercel.

`NEXT_PUBLIC_*` values are compiled into the build, so redeploy after changing them.

### Fly (Rust API), as secrets: `fly secrets set … -a vara-be`

| Variable | Value |
|---|---|
| `BETTER_AUTH_SECRET` | Same as Vercel (verifies session-cookie signatures) |
| `DATABASE_URL` / `DIRECT_URL` | Production Postgres |
| `ALLOWED_ORIGINS` | Optional. The three production origins are always allowed. |
| `INTERNAL_API_TOKEN` | ≥ 32 random chars, shared **only** with the ad server. If it's unset or short, `POST /api/ssp/earnings/credit` returns 503. |

### Google Cloud console (OAuth client)

- Authorised redirect URI: `https://varaads.com/api/auth/callback/google`
- Authorised JavaScript origin: `https://varaads.com`
- Remove the old `auth.`/`app.` URIs if they were added.

## 4. Production cookie and HTTPS behaviour

**Cookies over HTTPS.** With an `https://` `BETTER_AUTH_URL`, Better Auth names the cookie `__Secure-better-auth.session_token` and marks it `Secure`.
- The app-host cookie copies the same name and flags (`lib/appSession.ts`).
- The handoff cookie is `Secure` on https origins.
- The Rust API accepts both cookie names and verifies the HMAC signature (`src/session_cookie.rs`, unit-tested against a Better Auth fixture).

**Cookie scope.** Every cookie is host-only, HttpOnly and `SameSite=Lax`. None is set for `.varaads.com`.

| Cookie | Host | Lifetime | Removed |
|---|---|---|---|
| Login transaction (`better-auth.session_token`) | varaads.com | 10 min | When used by authorize, or expiry |
| DSP session (same name) | dsp.varaads.com | 7 days, absolute | DSP logout, global sign-out, expiry |
| SSP session (same name) | ssp.varaads.com | 7 days, absolute | SSP logout, global sign-out, expiry |
| `vara_handoff` (path `/auth/callback`) | dsp./ssp. | 10 min | At callback |
| `vara_last_portal` | varaads.com | 1 year | Preference only (pre-selects DSP/SSP on /login); never grants access |

Session tokens: 32 CSPRNG characters; the cookie is `token.base64(HMAC-SHA256(BETTER_AUTH_SECRET, token))`. The DB stores the token, but every checker also verifies the signature, so a DB leak alone can't produce a usable cookie. Sessions are never refreshed in place (`disableSessionRefresh`); each login creates new rows and tokens.

**What was verified locally.** Only over http, with central on `localhost:3002` and the apps on `dsp.localhost:3002` / `ssp.localhost:3002` (the defaults when the `NEXT_PUBLIC_*_URL` vars are unset; set `NEXT_PUBLIC_DEV_PORT` to the dev port). The https cookie names follow from the code paths above and haven't been exercised on a real https host. **Check them on a staging/preview domain first** (§6, step 4).

## 5. Database

**Additive migrations to apply in order** (`prisma migrate deploy`):
- `20261202120000_auth_session_handoff`: adds `session.parentSessionId`, `session.activeWorkspace`, the indexes, and the `rateLimit` table.
- `20261202180000_user_role`: adds `user.role TEXT NOT NULL DEFAULT 'user'`.
- `20261203090000_independent_sessions`: touches only the `session` table. Adds `sessionType` (default `'login'`) and `loginTarget`; classifies existing rows (child + dsp/ssp workspace → `app`, everything else → `legacy`); changes the parent FK to `ON DELETE SET NULL`; detaches all parents; adds the `session_type_check` constraint and a `(userId, sessionType)` index.

**No migration deletes rows or touches business data.** Before applying `20261203090000` in production:
1. `pg_dump` production.
2. Save the report: `SELECT ("parentSessionId" IS NOT NULL) child, "activeWorkspace", count(*) FROM session GROUP BY 1,2;`
3. Restore the dump into a scratch database, apply the migration there, and check: same number of `app` rows as "child + dsp/ssp" in the report, identical tokens/expiry, no row with a parent, and that deleting all `legacy` rows leaves every `app` row in place. (Locally: 17/17 checks passed.)

**Granting admin rights** (payout confirmation, statement finalisation):
```sql
UPDATE "user" SET role = 'admin' WHERE email = '<admin email>';
```

**Existing DSP/SSP logins survive the migration** (they become independent `app` sessions). Old `varaads.com` sessions become `legacy` and are refused, which only matters for someone mid-login at deploy time.

## 6. Deployment checklist (each step needs approval)

1. ☐ `pg_dump` of production, and row counts of `user`, `advertiser`, `publisher`, `campaign`, `payout` saved.
2. ☐ Deploy the Rust API with the new secrets. Fly's health check now uses `/health`; the old `/healthz` path didn't exist.
3. ☐ Run the migrations against production.
4. ☐ Deploy Next.js to a **preview/staging** domain set first and repeat the tests in §7 over https.
5. ☐ Add the domains in Vercel and Fly, then create the DNS records with the values they show.
6. ☐ Set the Google redirect URI.
7. ☐ Production deploy, then the smoke tests in §7.
8. ☐ Re-check the row counts from step 1 (they should be unchanged, apart from new sign-ups).

**Rollback.** Revert the Vercel deployment and Fly release. The new columns and constraint are harmless to old code, except that old code expects app sessions to have a live parent, so users would need to sign in again. No data is lost.

## 7. Smoke tests after deploy

1. Register on `/dsp/sign-up` and land on `dsp.varaads.com/onboarding`.
2. Click "Switch to SSP". You should get the **SSP sign-in** (separate login). Sign in; you get the add-account confirmation; confirm it and land on `ssp.varaads.com/onboarding`.
3. Both apps now stay signed in; switching between them needs no further login.
4. Log out on DSP. `ssp.varaads.com/dashboard` must **still be open**; `dsp.varaads.com/dashboard` must ask you to sign in.
5. In SSP → Settings → "Sign out of all apps and devices": both apps then ask you to sign in.
6. Run `curl -X POST https://api.varaads.com/api/ssp/earnings/credit`. It should return 401.
7. In DevTools, check that all three cookies are named `__Secure-better-auth.session_token`, are host-only and are `Secure`.

## 8. Known limitations

- **No email provider yet.** There is no email verification and no password reset. The sign-in page says so instead of linking to a missing page.
- **Pre-registered email can capture a later Google login.** Until email verification exists, someone can register with another person's email and password. If the real owner later signs in with Google, Google links to that account, and the first registrant still knows the password. This goes away once email verification is required.
- **Google sign-in: verified up to Google's sign-in page locally** (client id, redirect URI, PKCE and the forced account picker are accepted by Google). Completing a Google login needs a real Google account and must be done by a person. Google's own session at accounts.google.com is outside Varaads: an already-signed-in Google user can finish an app's Google login in one click, but it is still a separate, user-started login per app.
- **SSP "Analytics" page doesn't exist yet.** Unrelated to auth; that sidebar link 404s. (SSP "Settings" now holds Access & security.)
