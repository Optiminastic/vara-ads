import { z } from 'zod'

import type { WorkspaceUpdate } from '@/components/settings/types'
import { apiFetch } from '@/lib/apiFetch'

async function errorFrom(res: Response): Promise<Error> {
  const body = (await res.json().catch(() => ({}))) as { error?: unknown }
  return new Error(typeof body.error === 'string' ? body.error : `Request failed: ${res.status}`)
}

const NameSchema = z.object({ name: z.string() })

/** Rename the signed-in person (audit #39). */
export async function updateProfileName(name: string): Promise<string> {
  const res = await apiFetch('/api/me/dsp/profile', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  })
  if (!res.ok) throw await errorFrom(res)
  return NameSchema.parse(await res.json()).name
}

/**
 * Save the workspace details. Uses the onboarding endpoint, which rewrites
 * every field, so the caller must pass the contact fields it isn't editing.
 */
export async function updateWorkspace(input: WorkspaceUpdate): Promise<void> {
  const res = await apiFetch('/api/onboarding', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw await errorFrom(res)
}
