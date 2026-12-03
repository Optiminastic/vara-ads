// Keeps an in-progress "New ad group" form while the user detours to create
// an audience, so nothing typed so far is lost. Stored per browser tab only.

const KEY = "vara:ad-group-draft"

export function saveAdGroupDraft<T>(state: T): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // storage unavailable (private mode / quota): the detour still works, the form just starts fresh
  }
}

export function loadAdGroupDraft(): unknown {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as unknown) : null
  } catch {
    return null
  }
}

export function clearAdGroupDraft(): void {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    // ignore
  }
}

/** Only same-app dashboard paths may be used as a return target. */
export function safeReturnTo(raw: string | undefined): string | null {
  if (!raw || !raw.startsWith("/dashboard/") || raw.startsWith("//") || raw.includes("\\")) return null
  return raw
}

export function withAudience(returnTo: string, audienceId: string): string {
  const url = new URL(returnTo, "http://local")
  url.searchParams.set("audience", audienceId)
  return `${url.pathname}${url.search}`
}
