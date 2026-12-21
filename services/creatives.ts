import type { Creative } from '@prisma/client'

import type { CreateCreativeInput } from '@/components/ads/types'
import { apiFetch } from '@/lib/apiFetch'

interface CreativeResp {
  creative: Creative
}

async function jsonOrThrow<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string }
    throw new Error(body.error ?? `Request failed: ${res.status}`)
  }
  return res.json() as Promise<T>
}

export async function createCreative(input: CreateCreativeInput): Promise<CreativeResp> {
  return jsonOrThrow(
    await apiFetch('/api/creatives', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    }),
  )
}

export async function deleteCreative(id: string): Promise<{ ok: true }> {
  return jsonOrThrow(await apiFetch(`/api/creatives/${id}`, { method: 'DELETE' }))
}

/** Move an ad into one ad group of its campaign, or back to campaign-wide with null (audit #23). */
export async function setCreativeAdGroup(
  id: string,
  adGroupId: string | null,
): Promise<{ adGroupId: string | null }> {
  return jsonOrThrow(
    await apiFetch(`/api/creatives/${id}/ad-group`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adGroupId }),
    }),
  )
}
