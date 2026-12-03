import { cache } from "react"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { hostRole } from "@/lib/hosts"

/**
 * The signed-in user on an application host (dsp./ssp.). Only an independent
 * APP session counts, and only for this host's workspace:
 *  - sessionType must be 'app' (a varaads.com login transaction or a legacy
 *    row is never accepted here), and
 *  - activeWorkspace must equal this host (a DSP session is useless on SSP).
 * Better Auth has already verified the cookie signature and expiry. Nothing
 * about the other app's session is consulted: each app stands alone.
 */
export const getCachedSession = cache(async () => {
  const h = await headers()
  const role = hostRole(h.get("host"))
  if (role === "central") return null
  const session = await auth.api.getSession({ headers: h })
  if (!session || session.session.sessionType !== "app" || session.session.activeWorkspace !== role) return null
  return session
})
