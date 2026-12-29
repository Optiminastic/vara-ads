'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CalendarCheckIcon } from '@/icons'
import {
  DEFAULT_META_PRESET,
  META_DAYS_KEPT,
  META_PRESETS,
  addDays,
  parseMetaRange,
  todayIn,
} from '@/lib/metaDateRange'

const FIELD =
  'h-8 py-0 text-xs leading-none rounded-full border border-[rgba(55,50,47,0.16)] bg-white/60 hover:bg-white transition-colors text-[#37322F] shadow-[0_1px_0_rgba(255,255,255,0.6)] focus:ring-0 focus-visible:ring-0 focus-visible:border-[rgba(55,50,47,0.3)] md:text-xs'
const DATE_INPUT =
  'h-8 rounded-full border border-[rgba(55,50,47,0.16)] bg-white/60 px-2.5 text-xs text-[#37322F]'
const CUSTOM = 'custom'

function useNavigate(): (set: Record<string, string | null>) => void {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  return set => {
    const p = new URLSearchParams(searchParams.toString())
    for (const [k, v] of Object.entries(set)) {
      if (v === null) p.delete(k)
      else p.set(k, v)
    }
    const qs = p.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }
}

function CustomRange({ since, until }: { since: string; until: string }): React.JSX.Element {
  const navigate = useNavigate()
  const [from, setFrom] = useState(since)
  const [to, setTo] = useState(until)
  const today = todayIn(Intl.DateTimeFormat().resolvedOptions().timeZone)
  const oldest = addDays(today, -META_DAYS_KEPT)
  const apply = (): void => navigate({ since: from, until: to, range: null })
  return (
    <div className="flex items-center gap-1.5">
      <input
        type="date"
        aria-label="From"
        className={DATE_INPUT}
        value={from}
        min={oldest}
        max={today}
        onChange={e => setFrom(e.target.value)}
      />
      <span className="text-muted-foreground text-xs">to</span>
      <input
        type="date"
        aria-label="To"
        className={DATE_INPUT}
        value={to}
        min={oldest}
        max={today}
        onChange={e => setTo(e.target.value)}
      />
      <button
        type="button"
        onClick={apply}
        disabled={!from || !to}
        className="h-8 rounded-full bg-[#37322F] px-3 text-xs font-medium text-white disabled:opacity-50"
      >
        Apply
      </button>
    </div>
  )
}

/** Date filter of the Meta Ads page: Meta's presets or a custom range (last 90 days). */
export function MetaDateFilter(): React.JSX.Element {
  const searchParams = useSearchParams()
  const navigate = useNavigate()
  const choice = parseMetaRange(Object.fromEntries(searchParams.entries()))
  const [custom, setCustom] = useState(choice.kind === 'custom')
  const value = !custom && choice.kind === 'preset' ? choice.preset : CUSTOM
  const today = todayIn(Intl.DateTimeFormat().resolvedOptions().timeZone)

  function onChange(v: string): void {
    if (v === CUSTOM) return setCustom(true)
    setCustom(false)
    navigate({ range: v === DEFAULT_META_PRESET ? null : v, since: null, until: null })
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {custom && (
        <CustomRange
          since={choice.kind === 'custom' ? choice.since : addDays(today, -30)}
          until={choice.kind === 'custom' ? choice.until : addDays(today, -1)}
        />
      )}
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className={`${FIELD} w-40 gap-1.5 pr-2 pl-2.5`} aria-label="Date range">
          <CalendarCheckIcon className="text-muted-foreground size-3" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="end">
          {META_PRESETS.map(([key, label]) => (
            <SelectItem key={key} value={key} className="text-xs">
              {label}
            </SelectItem>
          ))}
          <SelectItem value={CUSTOM} className="text-xs">
            Custom range
          </SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}
