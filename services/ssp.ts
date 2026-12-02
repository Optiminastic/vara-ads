import type { Placement, PlacementStatus } from '@prisma/client'

import type { CreatePlacementInput, PlacementRow } from '@/components/ssp/inventory/types'
import type { SspOnboardingSubmitInput } from '@/components/ssp/onboarding/types'

export type OnboardingPlacement = Pick<Placement, 'id' | 'width' | 'height' | 'format'>

async function jsonOrThrow<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string }
    throw new Error(body.error ?? `Request failed: ${res.status}`)
  }
  return res.json() as Promise<T>
}

export async function submitSspOnboarding(
  input: SspOnboardingSubmitInput,
): Promise<{ placement: OnboardingPlacement }> {
  return jsonOrThrow(
    await fetch('/api/ssp/onboarding', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    }),
  )
}

export async function listPlacements(): Promise<{ placements: PlacementRow[] }> {
  return jsonOrThrow(await fetch('/api/ssp/placements', { cache: 'no-store' }))
}

// Body carries `floorCpmInr` (rupees per 1,000 impressions); the backend stores micros.
export async function createPlacement(
  input: CreatePlacementInput,
): Promise<{ placement: PlacementRow }> {
  return jsonOrThrow(
    await fetch('/api/ssp/placements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    }),
  )
}

export async function updatePlacementStatus(
  id: string,
  status: PlacementStatus,
): Promise<{ ok: true }> {
  return jsonOrThrow(
    await fetch(`/api/ssp/placements/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    }),
  )
}

export async function deletePlacement(id: string): Promise<{ ok: true }> {
  return jsonOrThrow(await fetch(`/api/ssp/placements/${id}`, { method: 'DELETE' }))
}
