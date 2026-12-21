import {
  type AdvertisingAccountList,
  AdvertisingAccountListSchema,
  CreatedAccountSchema,
  type NewAccountInput,
} from '@/components/accounts/types'

const BASE = '/api/advertisers'

async function errorOf(res: Response): Promise<Error> {
  const body = (await res.json().catch(() => ({}))) as { error?: string }
  return new Error(body.error ?? `Request failed: ${res.status}`)
}

async function send(path: string, init: RequestInit): Promise<unknown> {
  // Plain fetch, not apiFetch: these work at the user level, not on one account.
  const res = await fetch(`${BASE}${path}`, {
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })
  if (!res.ok) throw await errorOf(res)
  return res.json()
}

/** Every advertising account the signed-in user may use. */
export async function listAdvertisingAccounts(): Promise<AdvertisingAccountList> {
  return AdvertisingAccountListSchema.parse(await send('', { method: 'GET' }))
}

/** Creates an account and makes it this sign-in's active account. Returns its id. */
export async function createAdvertisingAccount(input: NewAccountInput): Promise<string> {
  const body = { projectName: input.projectName, websiteUrl: input.websiteUrl || null }
  const created = CreatedAccountSchema.parse(
    await send('', { method: 'POST', body: JSON.stringify(body) }),
  )
  return created.advertiser.id
}

/** Switches this sign-in (only) to the account. */
export async function switchAdvertisingAccount(id: string): Promise<void> {
  await send(`/${encodeURIComponent(id)}/activate`, { method: 'POST' })
}

/** The account new sign-ins open. */
export async function makeDefaultAdvertisingAccount(id: string): Promise<void> {
  await send(`/${encodeURIComponent(id)}/default`, { method: 'POST' })
}

export async function renameAdvertisingAccount(id: string, projectName: string): Promise<void> {
  await send(`/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ projectName }),
  })
}
