// Every DSP API call from the browser goes through apiFetch, which names the
// advertising account the page was rendered for. The backend checks the
// caller is a member of it (403 otherwise), so a request started in account A
// can never act on account B, even if another tab switched accounts meanwhile.

export const ADVERTISER_HEADER = 'x-vara-advertiser-id'

let activeAdvertiserId: string | null = null

/** Set by the dashboard shell to the account its page was rendered for. */
export function setApiAdvertiser(id: string | null): void {
  activeAdvertiserId = id
}

export function apiFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers)
  if (activeAdvertiserId && !headers.has(ADVERTISER_HEADER))
    headers.set(ADVERTISER_HEADER, activeAdvertiserId)
  return fetch(input, { ...init, headers })
}
