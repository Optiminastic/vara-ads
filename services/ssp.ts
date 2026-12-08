import type { PlacementStatus } from '@prisma/client'
import { z } from 'zod'

import { BrandSafetySchema, type BrandSafetySettings } from '@/components/ssp/brand-safety/types'
import {
  type PaymentProfile,
  type SavedPaymentProfile,
  SavedPaymentProfileSchema,
} from '@/components/ssp/home/types'
import type { CreatePlacementInput, PlacementRow } from '@/components/ssp/inventory/types'
import type { GetStartedInput } from '@/components/ssp/onboarding/types'
import {
  type AdCode,
  AdCodeSchema,
  SavedAdSettingsSchema,
  type SiteAdSettings,
  type SitePreview,
  SitePreviewSchema,
  type VerifyResult,
  VerifyResultSchema,
  toSiteAdFormats,
} from '@/components/ssp/site-ads/types'
import { type SiteRow, SiteSchema } from '@/components/ssp/sites/types'

async function jsonOrThrow<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string }
    throw new Error(body.error ?? `Request failed: ${res.status}`)
  }
  return res.json() as Promise<T>
}

type SspOnboardingBody = Omit<GetStartedInput, 'website'> & { website?: string | undefined }

// "Let's get you started": first site (optional), suggestions opt-in, payout country, terms.
export async function submitSspOnboarding(input: SspOnboardingBody): Promise<unknown> {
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

// Body carries `floorCpmInr` (rupees per 1,000 impressions); the backend stores floorCpmMicros.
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

// ---- Sites ----
export async function addSite(website: string): Promise<SiteRow> {
  const body = await jsonOrThrow<unknown>(
    await fetch('/api/ssp/sites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ website }),
    }),
  )
  return z.object({ site: SiteSchema }).parse(body).site
}

export async function updateSite(id: string, website: string): Promise<SiteRow> {
  const body = await jsonOrThrow<unknown>(
    await fetch(`/api/ssp/sites/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ website }),
    }),
  )
  return z.object({ site: SiteSchema }).parse(body).site
}

export async function removeSite(id: string): Promise<void> {
  await jsonOrThrow<unknown>(
    await fetch(`/api/ssp/sites/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  )
}

// ---- Brand safety ----
export async function saveBrandSafety(
  input: BrandSafetySettings,
): Promise<{ blockedVerticals: string[]; blockedDomains: string[] }> {
  const body = await jsonOrThrow<unknown>(
    await fetch('/api/ssp/brand-safety', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    }),
  )
  return BrandSafetySchema.parse(body)
}

// ---- Payment profile ("Tell us about you") ----
export async function savePaymentProfile(input: PaymentProfile): Promise<SavedPaymentProfile> {
  const body = await jsonOrThrow<unknown>(
    await fetch('/api/ssp/payment-profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...input,
        addressLine2: input.addressLine2 || null,
        phone: input.phone || null,
      }),
    }),
  )
  return z.object({ profile: SavedPaymentProfileSchema }).parse(body).profile
}

// ---- Site code, verification, preview, site-wide formats ----
export async function getAdCode(): Promise<AdCode> {
  return AdCodeSchema.parse(
    await jsonOrThrow<unknown>(await fetch('/api/ssp/ad-code', { cache: 'no-store' })),
  )
}

export async function verifySiteCode(siteId: string): Promise<VerifyResult> {
  const res = await fetch(`/api/ssp/sites/${encodeURIComponent(siteId)}/verify`, { method: 'POST' })
  return VerifyResultSchema.parse(await jsonOrThrow<unknown>(res))
}

export async function getSitePreview(siteId: string): Promise<SitePreview> {
  const res = await fetch(`/api/ssp/sites/${encodeURIComponent(siteId)}/preview`, {
    cache: 'no-store',
  })
  return SitePreviewSchema.parse(await jsonOrThrow<unknown>(res))
}

export async function saveSiteAdSettings(
  siteId: string,
  settings: SiteAdSettings,
): Promise<SiteAdSettings> {
  const res = await fetch(`/api/ssp/sites/${encodeURIComponent(siteId)}/ad-settings`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings),
  })
  const saved = SavedAdSettingsSchema.parse(await jsonOrThrow<unknown>(res))
  return { autoAds: saved.autoAds, formats: toSiteAdFormats(saved.adFormats) }
}

// ---- Ad unit code ----
const AdUnitCodeSchema = z.object({ name: z.string(), snippet: z.string() })
export type AdUnitCode = z.infer<typeof AdUnitCodeSchema>

export async function getAdUnitCode(placementId: string): Promise<AdUnitCode> {
  const res = await fetch(`/api/ssp/placements/${encodeURIComponent(placementId)}/code`, {
    cache: 'no-store',
  })
  return AdUnitCodeSchema.parse(await jsonOrThrow<unknown>(res))
}
