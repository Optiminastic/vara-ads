"use client"

import { useState } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { BRAND_ICONS } from "./brandIcons"
import { PickerDialog } from "./PickerDialog"

interface ChecklistOption<T extends string> {
  value: T
  label: string
}

interface ChecklistDialogProps<T extends string> {
  open: boolean
  title: string
  description: string
  options: readonly ChecklistOption<T>[]
  value: T[]
  onClose: () => void
  onSave: (values: T[]) => void
}

/** Checkbox list (operating systems, browsers). No versions or conditions. */
export function ChecklistDialog<T extends string>(p: ChecklistDialogProps<T>): React.JSX.Element {
  const [draft, setDraft] = useState<T[]>(p.value)
  const toggle = (v: T): void =>
    setDraft((d) => (d.includes(v) ? d.filter((x) => x !== v) : [...d, v]))
  const allOn = draft.length === p.options.length

  return (
    <PickerDialog
      open={p.open}
      title={p.title}
      description={p.description}
      onCancel={p.onClose}
      onConfirm={() => p.onSave(p.options.map((o) => o.value).filter((v) => draft.includes(v)))}
    >
      <div className="mb-2 flex justify-end">
        <button
          type="button"
          onClick={() => setDraft(allOn ? [] : p.options.map((o) => o.value))}
          className="text-[11px] font-medium text-[#37322F] hover:underline"
        >
          {allOn ? "Clear all" : "Select all"}
        </button>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {p.options.map((o) => {
          const on = draft.includes(o.value)
          const Icon = BRAND_ICONS[o.value]
          return (
            <label
              key={o.value}
              className={`flex h-10 cursor-pointer items-center gap-2.5 rounded-md border px-3 text-xs transition-colors ${
                on ? "border-[#37322F] bg-[#F7F4F1] text-[#37322F]" : "border-[rgba(55,50,47,0.15)] bg-white text-[#37322F] hover:bg-[#F7F4F1]"
              }`}
            >
              <Checkbox checked={on} onCheckedChange={() => toggle(o.value)} />
              {Icon && <Icon className="size-[18px] shrink-0" aria-hidden />}
              <span className="font-medium">{o.label}</span>
            </label>
          )
        })}
      </div>
    </PickerDialog>
  )
}
