"use client"

import type { ReactNode } from "react"
import { CircleXmarkIcon } from "@/icons"
import type { RuleMode } from "./types"

export interface Chip {
  key: string
  label: string
  mode?: RuleMode
  icon?: React.ElementType | undefined
}

interface PickerFieldProps {
  label: string
  buttonText: string
  chips: Chip[]
  onOpen: () => void
  onRemove: (key: string) => void
  /** Rendered left of the button (e.g. the Include / Exclude toggle). */
  leading?: ReactNode
}

const MAX_CHIPS = 14

/** A "Select … (n)" button with the current selection shown as removable chips. */
export function PickerField({ label, buttonText, chips, onOpen, onRemove, leading }: PickerFieldProps): React.JSX.Element {
  const shown = chips.slice(0, MAX_CHIPS)
  const hidden = chips.length - shown.length
  return (
    <div className="space-y-1.5">
      <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">{label}</span>
      <div className="flex gap-2">
        {leading}
        <button
          type="button"
          onClick={onOpen}
          className={`h-9 flex-1 rounded-md border text-xs font-semibold transition-colors ${
            chips.length
              ? "border-[#37322F] bg-white text-[#37322F] hover:bg-[#F7F4F1]"
              : "border-[rgba(55,50,47,0.2)] bg-[#F7F4F1] text-[#37322F] hover:bg-[#F0EBE6]"
          }`}
        >
          {buttonText}
        </button>
      </div>
      {chips.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {shown.map((c) => (
            <span
              key={c.key}
              className={`inline-flex items-center gap-1 rounded-full border py-0.5 pl-2 pr-1 text-[10px] font-medium ${chipTone(c.mode)}`}
            >
              {c.mode === "exclude" && <span aria-hidden>⊘</span>}
              {c.icon && <c.icon className="size-3.5 shrink-0" aria-hidden />}
              {c.label}
              <button type="button" aria-label={`Remove ${c.label}`} onClick={() => onRemove(c.key)} className="opacity-60 hover:opacity-100">
                <CircleXmarkIcon className="size-3" />
              </button>
            </span>
          ))}
          {hidden > 0 && (
            <button type="button" onClick={onOpen} className="rounded-full px-2 py-0.5 text-[10px] font-medium text-muted-foreground hover:text-[#37322F]">
              +{hidden} more
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function chipTone(mode: RuleMode | undefined): string {
  if (mode === "include") return "border-[#15803D]/30 bg-[#E8F5E9] text-[#15803D]"
  if (mode === "exclude") return "border-[#B91C1C]/30 bg-[#FDECEC] text-[#B91C1C]"
  return "border-[rgba(55,50,47,0.15)] bg-white text-[#37322F]"
}
