import type { SearchResults } from '@/services/search'

export type SearchKind = 'Campaign' | 'Ad group' | 'Ad'

export interface SearchOption {
  key: string
  kind: SearchKind
  name: string
  detail: string
  href: string
}

const STATUS: Record<string, string> = {
  DRAFT: 'Draft',
  ACTIVE: 'Active',
  PAUSED: 'Paused',
  ENDED: 'Ended',
}

/** Flatten the grouped results into one keyboard-navigable list, in group order. */
export function searchOptions(r: SearchResults | undefined): SearchOption[] {
  if (!r) return []
  return [
    ...r.campaigns.map(h => ({
      key: `c-${h.id}`,
      kind: 'Campaign' as const,
      name: h.name,
      detail: STATUS[h.detail] ?? h.detail,
      href: `/dashboard/campaigns/${h.id}`,
    })),
    ...r.adGroups.map(h => ({
      key: `g-${h.id}`,
      kind: 'Ad group' as const,
      name: h.name,
      detail: `in ${h.detail}`,
      href: `/dashboard/ad-groups/${h.id}`,
    })),
    ...r.ads.map(h => ({
      key: `a-${h.id}`,
      kind: 'Ad' as const,
      name: h.name,
      detail: `in ${h.detail}`,
      href: `/dashboard/ads/${h.id}`,
    })),
  ]
}
