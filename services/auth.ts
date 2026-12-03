import { z } from 'zod'
import { ORIGINS } from '@/lib/hosts'

const LogoutResponseSchema = z.object({ redirectTo: z.string().url() })

/**
 * Logs out of THIS app only (the other app stays signed in) and returns where
 * to send the browser next: this app's sign-in page.
 */
export async function logoutApp(): Promise<string> {
  try {
    const res = await fetch('/auth/logout', { method: 'POST', credentials: 'same-origin' })
    const parsed = LogoutResponseSchema.safeParse(await res.json())
    return parsed.success ? parsed.data.redirectTo : ORIGINS.central
  } catch {
    return ORIGINS.central
  }
}
