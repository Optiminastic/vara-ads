export interface ListOption {
  value: string
  label: string
}

/** A dropdown filter bound to one URL parameter. Its first option should be "all". */
export interface ListFilter {
  param: string
  label: string
  options: ListOption[]
}

export const STATUS_FILTER: ListFilter = {
  param: 'status',
  label: 'Status',
  options: [
    { value: 'all', label: 'All statuses' },
    { value: 'ACTIVE', label: 'Active' },
    { value: 'PAUSED', label: 'Paused' },
    { value: 'DRAFT', label: 'Draft' },
    { value: 'ENDED', label: 'Ended' },
  ],
}

/** A URL parameter's value if it's one of the allowed options (and not "all"). */
export function pickParam<T extends string>(
  raw: string | undefined,
  allowed: readonly T[],
): T | undefined {
  return allowed.find(v => v === raw)
}

/** True when any list filter is set, so the empty state can say "match your filters". */
export function hasFilters(params: Record<string, string | undefined>, names: string[]): boolean {
  return names.some(n => Boolean(params[n]) && params[n] !== 'all')
}
