// Ad click destinations: https web addresses only. `new URL()` and zod's
// `.url()` both accept `javascript:alert(1)`, so neither is safe on its own
// for a value that ends up in an href. Mirrors `is_click_url` in Vara-Be.

export const MAX_CLICK_URL_LENGTH = 2048

export const CLICK_URL_ERROR = 'Use a web address starting with https://, e.g. https://example.com'

const HOST_RE = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/
const UNSAFE_CHARS_RE = /[\s"'<>\\]/

export function isHttpsUrl(value: string): boolean {
  if (value.length > MAX_CLICK_URL_LENGTH || UNSAFE_CHARS_RE.test(value)) return false
  if (!value.toLowerCase().startsWith('https://')) return false
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && HOST_RE.test(url.hostname) && !url.username && !url.password
  } catch {
    return false
  }
}

// The value to put in an href, or undefined when it is not a safe https URL.
export function safeHref(value: string | null | undefined): string | undefined {
  return value && isHttpsUrl(value) ? value : undefined
}
