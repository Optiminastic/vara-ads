import { z } from 'zod'

import { apiFetch } from '@/lib/apiFetch'

const NavSchema = z.object({ step: z.number().int(), furthest: z.number().int() })
const ServerDraftSchema = z.object({
  state: z.record(z.unknown()),
  invalid: z.array(z.string()).default([]),
  nav: NavSchema.nullable().optional(),
  savedAt: z.number(),
})
const GetSchema = z.object({ draft: ServerDraftSchema.nullable() })
const SavedSchema = z.object({ savedAt: z.number() })

export type ServerDraft = z.infer<typeof ServerDraftSchema>

export interface DraftPayload {
  state: unknown
  invalid: string[]
  nav: z.infer<typeof NavSchema>
}

const URL = '/api/campaign-draft'

/** The advertiser's saved new-campaign draft, or null (audit #34). */
export async function fetchCampaignDraft(): Promise<ServerDraft | null> {
  const res = await apiFetch(URL, { cache: 'no-store' })
  if (!res.ok) throw new Error(`Loading the draft failed: ${res.status}`)
  return GetSchema.parse(await res.json()).draft
}

/**
 * Saves the draft and returns when the server saved it. `keepalive` lets the
 * request finish while the page is being closed.
 */
export async function saveCampaignDraft(payload: DraftPayload, keepalive = false): Promise<number> {
  const res = await apiFetch(URL, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive,
  })
  if (!res.ok) throw new Error(`Saving the draft failed: ${res.status}`)
  return SavedSchema.parse(await res.json()).savedAt
}

export async function deleteCampaignDraft(): Promise<void> {
  const res = await apiFetch(URL, { method: 'DELETE' })
  if (!res.ok) throw new Error(`Discarding the draft failed: ${res.status}`)
}
