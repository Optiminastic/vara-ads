import { z } from 'zod'

import { apiFetch } from '@/lib/apiFetch'

const HitSchema = z.object({ id: z.string(), name: z.string(), detail: z.string() })
const ResultsSchema = z.object({
  campaigns: z.array(HitSchema),
  adGroups: z.array(HitSchema),
  ads: z.array(HitSchema),
})
export type SearchHit = z.infer<typeof HitSchema>
export type SearchResults = z.infer<typeof ResultsSchema>

/** The advertiser's campaigns, ad groups and ads whose name contains `q` (audit #36). */
export async function searchWorkspace(q: string, signal?: AbortSignal): Promise<SearchResults> {
  const res = await apiFetch(`/api/search?q=${encodeURIComponent(q)}`, {
    cache: 'no-store',
    ...(signal ? { signal } : {}),
  })
  if (!res.ok) throw new Error(`Search failed: ${res.status}`)
  return ResultsSchema.parse(await res.json())
}
