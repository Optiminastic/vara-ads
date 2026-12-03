"use client"

import { CircleXmarkIcon } from "@/icons"
import type { RuleMode } from "./types"

interface ModeBadgeProps {
  mode: RuleMode
}

export function ModeBadge({ mode }: ModeBadgeProps): React.JSX.Element {
  const include = mode === "include"
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 text-[10px] font-medium ${include ? "text-[#15803D]" : "text-[#B91C1C]"}`}>
      <span className={`size-1.5 rounded-full ${include ? "bg-[#15803D]" : "bg-[#B91C1C]"}`} />
      {include ? "Included" : "Excluded"}
    </span>
  )
}

interface SelectedItemProps {
  label: string
  mode: RuleMode
  onRemove: () => void
}

/** One row in a picker's "Selected" column. */
export function SelectedItem({ label, mode, onRemove }: SelectedItemProps): React.JSX.Element {
  return (
    <li className="flex items-center gap-2 rounded-md border border-[rgba(55,50,47,0.12)] bg-white px-3 py-2">
      <span className="min-w-0 flex-1 truncate text-xs text-[#37322F]">{label}</span>
      <ModeBadge mode={mode} />
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label}`}
        className="text-muted-foreground hover:text-[#37322F]"
      >
        <CircleXmarkIcon className="size-3.5" />
      </button>
    </li>
  )
}

interface SelectedColumnProps {
  count: number
  emptyText: string
  onClear: () => void
  children: React.ReactNode
}

/** Right-hand "Selected (n)" column with Clear all. */
export function SelectedColumn({ count, emptyText, onClear, children }: SelectedColumnProps): React.JSX.Element {
  return (
    <div className="flex min-h-[220px] flex-col gap-2 border-t border-[rgba(55,50,47,0.1)] pt-3 md:border-l md:border-t-0 md:pl-4 md:pt-0">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-[#37322F]">Selected ({count === 0 ? "Any" : count})</span>
        {count > 0 && (
          <button type="button" onClick={onClear} className="text-[11px] font-medium text-[#37322F] hover:underline">
            Clear all
          </button>
        )}
      </div>
      {count === 0 ? (
        <p className="pt-4 text-center text-[11px] text-muted-foreground">{emptyText}</p>
      ) : (
        <ul className="flex flex-col gap-1.5">{children}</ul>
      )}
    </div>
  )
}
