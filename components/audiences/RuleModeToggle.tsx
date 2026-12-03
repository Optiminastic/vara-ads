"use client"

import type { RuleMode } from "./types"

interface RuleModeToggleProps {
  value: RuleMode
  onChange: (mode: RuleMode) => void
}

const OPTIONS: { value: RuleMode; label: string; active: string }[] = [
  { value: "include", label: "Include", active: "border-[#15803D]/40 bg-[#E8F5E9] text-[#15803D]" },
  { value: "exclude", label: "Exclude", active: "border-[#B91C1C]/40 bg-[#FDECEC] text-[#B91C1C]" },
]

/** Include / Exclude segmented switch shown next to OS and browser pickers. */
export function RuleModeToggle({ value, onChange }: RuleModeToggleProps): React.JSX.Element {
  return (
    <div className="inline-flex h-9 shrink-0 overflow-hidden rounded-md border border-[rgba(55,50,47,0.15)] bg-white">
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={`w-20 border text-xs font-medium transition-colors first:rounded-l-md last:rounded-r-md ${
            value === o.value ? o.active : "border-transparent text-muted-foreground hover:bg-[#F7F4F1]"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
