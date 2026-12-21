import { z } from 'zod'

import { AudienceRulesSchema, type CreateAudienceInput } from '@/components/audiences/types'
import { apiFetch } from '@/lib/apiFetch'

const CreatedSchema = z.object({ audience: z.object({ id: z.string(), name: z.string() }) })
export type CreatedAudience = z.infer<typeof CreatedSchema>['audience']

async function errorFrom(res: Response): Promise<Error> {
  const body = (await res.json().catch(() => ({}))) as { error?: unknown }
  return new Error(typeof body.error === 'string' ? body.error : `Request failed: ${res.status}`)
}

export async function createAudience(input: CreateAudienceInput): Promise<CreatedAudience> {
  const res = await apiFetch('/api/audiences', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw await errorFrom(res)
  return CreatedSchema.parse(await res.json()).audience
}

export async function updateAudience(
  id: string,
  input: CreateAudienceInput,
): Promise<CreatedAudience> {
  const res = await apiFetch(`/api/audiences/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw await errorFrom(res)
  return CreatedSchema.parse(await res.json()).audience
}

export async function deleteAudience(id: string): Promise<void> {
  const res = await apiFetch(`/api/audiences/${encodeURIComponent(id)}`, { method: 'DELETE' })
  if (!res.ok) throw await errorFrom(res)
}

const ListSchema = z.object({
  audiences: z.array(z.object({ id: z.string(), name: z.string(), rules: AudienceRulesSchema })),
})
export type SavedAudience = z.infer<typeof ListSchema>['audiences'][number]

/** The advertiser's saved audiences, newest first. */
export async function listAudiences(): Promise<SavedAudience[]> {
  const res = await apiFetch('/api/audiences', { cache: 'no-store' })
  if (!res.ok) throw await errorFrom(res)
  return ListSchema.parse(await res.json()).audiences
}
