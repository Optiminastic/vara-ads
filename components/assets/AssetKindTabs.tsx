import { KIND_TABS } from '@/lib/assetLibrary'

import type { AssetKind } from './types'

interface AssetKindTabsProps {
  active: AssetKind
  counts: Record<AssetKind, number>
  onChange: (kind: AssetKind) => void
}

/** Images / GIFs / Videos switch with counts for the current folder. */
export function AssetKindTabs({ active, counts, onChange }: AssetKindTabsProps): React.JSX.Element {
  return (
    <div
      role="tablist"
      aria-label="Asset type"
      className="flex items-center gap-5 border-b border-[rgba(55,50,47,0.12)]"
    >
      {KIND_TABS.map(({ kind, label }) => {
        const on = kind === active
        return (
          <button
            key={kind}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(kind)}
            className={`-mb-px border-b-2 pb-2 text-[13px] transition-colors ${on ? 'border-[#37322F] font-medium text-[#37322F]' : 'border-transparent text-[#37322F]/55 hover:text-[#37322F]'}`}
          >
            {label} <span className="tabular-nums">({counts[kind]})</span>
          </button>
        )
      })}
    </div>
  )
}
