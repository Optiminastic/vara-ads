import Link from 'next/link'

import type { MetaTab } from './reportTypes'

interface Props {
  active: MetaTab
  counts: Record<MetaTab, number>
  /** The current query string without `tab`, kept when switching tabs. */
  query: string
}

const TABS: [MetaTab, string][] = [
  ['campaigns', 'Campaigns'],
  ['adsets', 'Ad sets'],
  ['ads', 'Ads'],
]

function href(tab: MetaTab, query: string): string {
  const p = new URLSearchParams(query)
  if (tab === 'campaigns') p.delete('tab')
  else p.set('tab', tab)
  const qs = p.toString()
  return qs ? `/dashboard/meta-ads?${qs}` : '/dashboard/meta-ads'
}

/** Campaigns · Ad sets · Ads, like Meta Ads Manager. */
export function MetaReportTabs({ active, counts, query }: Props): React.JSX.Element {
  return (
    <nav aria-label="Meta Ads views" className="flex items-center gap-1">
      {TABS.map(([tab, label]) => {
        const on = tab === active
        return (
          <Link
            key={tab}
            href={href(tab, query)}
            scroll={false}
            aria-current={on ? 'page' : undefined}
            className={`flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors ${
              on ? 'bg-[#37322F] text-white' : 'text-[#37322F] hover:bg-white/70'
            }`}
          >
            {label}
            <span className={`tabular-nums ${on ? 'text-white/70' : 'text-muted-foreground'}`}>
              {counts[tab]}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}
