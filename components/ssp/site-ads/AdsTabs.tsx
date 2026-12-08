import Link from 'next/link'

export type AdsTab = 'sites' | 'units'

interface AdsTabsProps {
  active: AdsTab
}

const TABS: { value: AdsTab; label: string; href: string }[] = [
  { value: 'sites', label: 'By site', href: '/dashboard/ads' },
  { value: 'units', label: 'By ad unit', href: '/dashboard/ads?tab=units' },
]

/** "By site" / "By ad unit" tabs on the Ads page. */
export function AdsTabs({ active }: AdsTabsProps): React.JSX.Element {
  return (
    <nav aria-label="Ads views" className="flex border-b border-[rgba(55,50,47,0.12)]">
      {TABS.map(t => (
        <Link
          key={t.value}
          href={t.href}
          aria-current={active === t.value ? 'page' : undefined}
          className={`-mb-px w-36 border-b-2 py-2.5 text-center text-[13px] transition-colors ${
            active === t.value
              ? 'border-[#37322F] font-medium text-[#37322F]'
              : 'border-transparent text-[#37322F]/55 hover:text-[#37322F]'
          }`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  )
}
