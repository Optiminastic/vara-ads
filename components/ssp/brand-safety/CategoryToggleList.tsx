'use client'

import type { Vertical } from '@prisma/client'

import { Switch } from '@/components/ui/switch'
import { VERTICAL_OPTIONS } from '@/lib/campaignOptions'

interface CategoryToggleListProps {
  blocked: Vertical[]
  disabled: boolean
  onChange: (blocked: Vertical[]) => void
}

/** Advertiser categories, each allowed (switch on) or blocked (switch off). */
export function CategoryToggleList({
  blocked,
  disabled,
  onChange,
}: CategoryToggleListProps): React.JSX.Element {
  const toggle = (v: Vertical, allowed: boolean): void =>
    onChange(allowed ? blocked.filter(b => b !== v) : [...blocked, v])
  return (
    <ul className="grid gap-x-6 sm:grid-cols-2">
      {VERTICAL_OPTIONS.map(o => {
        const allowed = !blocked.includes(o.value)
        return (
          <li
            key={o.value}
            className="flex items-center justify-between gap-3 border-b border-[rgba(55,50,47,0.06)] py-2.5"
          >
            <div className="min-w-0">
              <p className="text-[12px] font-medium text-[#37322F]">{o.label}</p>
              <p className="text-muted-foreground truncate text-[10px]">{o.desc}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className={`text-[10px] ${allowed ? 'text-[#15803D]' : 'text-[#B91C1C]'}`}>
                {allowed ? 'Allowed' : 'Blocked'}
              </span>
              <Switch
                checked={allowed}
                disabled={disabled}
                onCheckedChange={on => toggle(o.value, on)}
                aria-label={`Allow ${o.label} ads`}
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
