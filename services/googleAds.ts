import { z } from 'zod'

import { type CopyResult, CopyResultSchema } from '@/components/google-ads/importedTypes'
import {
  type GoogleAdsStatus,
  GoogleAdsStatusSchema,
  type ImportResult,
  ImportResultSchema,
} from '@/components/google-ads/types'
import { apiFetch } from '@/lib/apiFetch'

const BASE = '/api/integrations/google-ads'

async function errorOf(res: Response): Promise<Error> {
  const body = (await res.json().catch(() => ({}))) as { error?: string }
  return new Error(body.error ?? `Request failed: ${res.status}`)
}

async function send(path: string, init: RequestInit): Promise<unknown> {
  const res = await apiFetch(`${BASE}${path}`, { cache: 'no-store', ...init })
  if (!res.ok) throw await errorOf(res)
  return res.json()
}

/** Connection, accounts and import status for the Integrations page. */
export async function getGoogleAdsStatus(): Promise<GoogleAdsStatus> {
  return GoogleAdsStatusSchema.parse(await send('', { method: 'GET' }))
}

/** The Google consent page to send the browser to. */
export async function startGoogleAdsConnect(): Promise<string> {
  const body = z.object({ url: z.string().url() }).parse(await send('/connect', { method: 'POST' }))
  return body.url
}

/** Disconnect Google Ads and delete everything imported from it. */
export async function disconnectGoogleAds(): Promise<void> {
  await send('', { method: 'DELETE' })
}

/** Look again for the Google Ads accounts this Google login can reach. */
export interface FoundAccounts {
  found: number
  /** Accounts Google listed but refused to open (usually not set up yet). */
  skipped: number
}

export async function refreshGoogleAdsAccounts(): Promise<FoundAccounts> {
  const body = z
    .object({ found: z.number(), skipped: z.array(z.string()).default([]) })
    .parse(await send('/accounts/refresh', { method: 'POST' }))
  return { found: body.found, skipped: body.skipped.length }
}

/** Include or exclude one account from importing. */
export async function setGoogleAdsImport(id: string, importEnabled: boolean): Promise<void> {
  await send(`/accounts/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ importEnabled }),
  })
}

/** Import one account now. */
export async function importGoogleAdsAccount(id: string): Promise<ImportResult> {
  const path = `/accounts/${encodeURIComponent(id)}/import`
  return ImportResultSchema.parse(await send(path, { method: 'POST' }))
}

/** Make a draft Varaads campaign from an imported Google Ads campaign. */
export async function copyGoogleAdsCampaign(
  id: string,
  values: { vertical: string; budgetInr: number },
): Promise<CopyResult> {
  const path = `/campaigns/${encodeURIComponent(id)}/copy`
  const body = await send(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  })
  return CopyResultSchema.parse(body)
}
