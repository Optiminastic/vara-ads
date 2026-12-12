const KEY = 'vara:notifications-seen-at'

/** When the panel was last opened in this browser (ms), or 0. */
export function readSeenAt(): number {
  try {
    const v = Number(window.localStorage.getItem(KEY))
    return Number.isFinite(v) ? v : 0
  } catch {
    return 0
  }
}

export function writeSeenAt(ms: number): void {
  try {
    window.localStorage.setItem(KEY, String(ms))
  } catch {
    // Storage blocked (private mode): items just stay unread until next open.
  }
}

/** Unread = happened after the panel was last opened. */
export function isUnread(at: string, seenAt: number): boolean {
  return new Date(at).getTime() > seenAt
}
