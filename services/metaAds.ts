import { z } from 'zod'

import { type CopyResult, CopyResultSchema } from '@/components/google-ads/importedTypes'
import {
  type MetaAdsStatus,
  MetaAdsStatusSchema,
  type MetaImportResult,
  MetaImportResultSchema,
} from '@/components/meta-ads/types'
import { apiFetch } from '@/lib/apiFetch'

const BASE = '/api/integrations/meta-ads'

async function errorOf(res: Response): Promise<Error> {
  const body = (await res.json().catch(() => ({}))) as { error?: string }
  return new Error(body.error ?? `Request failed: ${res.status}`)
}

async function send(path: string, init: RequestInit): Promise<unknown> {
  const res = await apiFetch(`${BASE}${path}`, { cache: 'no-store', ...init })
  if (!res.ok) throw await errorOf(res)
  return res.json()
}

/** Connection, ad accounts and import status for the Integrations page. */
export async function getMetaAdsStatus(): Promise<MetaAdsStatus> {
  return MetaAdsStatusSchema.parse(await send('', { method: 'GET' }))
}

/** The Facebook Login page to send the browser to. */
export async function startMetaAdsConnect(): Promise<string> {
  const body = z.object({ url: z.string().url() }).parse(await send('/connect', { method: 'POST' }))
  return body.url
}

/** Disconnect Meta Ads and delete everything imported from it. */
export async function disconnectMetaAds(): Promise<void> {
  await send('', { method: 'DELETE' })
}

/** Look again for the ad accounts this Facebook login can reach. Returns how many. */
export async function refreshMetaAdsAccounts(): Promise<number> {
  const body = z
    .object({ found: z.number() })
    .parse(await send('/accounts/refresh', { method: 'POST' }))
  return body.found
}

/** Include or exclude one ad account from importing. */
export async function setMetaAdsImport(id: string, importEnabled: boolean): Promise<void> {
  await send(`/accounts/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ importEnabled }),
  })
}

/** Import one ad account now. */
export async function importMetaAdsAccount(id: string): Promise<MetaImportResult> {
  const path = `/accounts/${encodeURIComponent(id)}/import`
  return MetaImportResultSchema.parse(await send(path, { method: 'POST' }))
}

/** Make a draft Varaads campaign from an imported Meta campaign. */
export async function copyMetaAdsCampaign(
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
