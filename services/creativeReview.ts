import { z } from 'zod'

import { apiFetch } from '@/lib/apiFetch'

export type ReviewDecision = 'APPROVED' | 'REJECTED'

const ErrorBody = z.object({ error: z.string() })

/** Approves or rejects a creative. Admin only; the backend checks the role. */
export async function reviewCreative(
  id: string,
  decision: ReviewDecision,
  reason: string,
): Promise<void> {
  const res = await apiFetch(`/api/admin/creatives/${encodeURIComponent(id)}/review`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(decision === 'REJECTED' ? { decision, reason } : { decision }),
  })
  if (res.ok) return
  const body = ErrorBody.safeParse(await res.json().catch(() => ({})))
  throw new Error(body.success ? body.data.error : `Request failed: ${res.status}`)
}
