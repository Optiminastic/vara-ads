/** "Dec 12, 2026": the short date used on the settings cards. */
export function shortDateLabel(d: Date): string {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
