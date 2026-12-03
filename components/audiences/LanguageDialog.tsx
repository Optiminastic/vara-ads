"use client"

import { useMemo, useState } from "react"
import { LANGUAGES, languageName } from "@/lib/geo/geoData"
import { SearchIcon } from "@/icons"
import { PickerDialog } from "./PickerDialog"
import { SelectedColumn, SelectedItem } from "./SelectedItem"
import type { LanguageRule, RuleMode } from "./types"

interface LanguageDialogProps {
  open: boolean
  value: LanguageRule[]
  onClose: () => void
  onSave: (languages: LanguageRule[]) => void
}

export function LanguageDialog({ open, value, onClose, onSave }: LanguageDialogProps): React.JSX.Element {
  const [draft, setDraft] = useState<LanguageRule[]>(value)
  const [query, setQuery] = useState("")
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? LANGUAGES.filter((l) => l.name.toLowerCase().includes(q)) : LANGUAGES
  }, [query])

  const set = (code: string, mode: RuleMode): void =>
    setDraft((d) => [...d.filter((l) => l.code !== code), { code, mode }])
  const remove = (code: string): void => setDraft((d) => d.filter((l) => l.code !== code))

  return (
    <PickerDialog
      open={open}
      wide
      title="Select languages"
      description="Target or exclude people by browser language. Leave empty for any language."
      onCancel={onClose}
      onConfirm={() => onSave(draft)}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-[#37322F]">Available</span>
          <div className="relative">
            <SearchIcon className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              className="h-9 w-full rounded-md border border-[rgba(55,50,47,0.15)] bg-white pl-8 pr-3 text-xs outline-none focus:border-[#37322F]"
            />
          </div>
          <ul className="flex max-h-[42vh] flex-col gap-1.5 overflow-y-auto pr-1">
            {visible.map((l) => {
              const mode = draft.find((d) => d.code === l.code)?.mode
              return (
                <li key={l.code} className="flex items-center gap-2 rounded-md border border-[rgba(55,50,47,0.12)] bg-white px-3 py-2">
                  <span className="flex-1 text-xs text-[#37322F]">{l.name}</span>
                  <ChoiceButton mode="include" active={mode === "include"} onClick={() => set(l.code, "include")} />
                  <ChoiceButton mode="exclude" active={mode === "exclude"} onClick={() => set(l.code, "exclude")} />
                </li>
              )
            })}
          </ul>
        </div>
        <SelectedColumn count={draft.length} emptyText="No language restrictions." onClear={() => setDraft([])}>
          {draft.map((l) => (
            <SelectedItem key={l.code} label={languageName(l.code)} mode={l.mode} onRemove={() => remove(l.code)} />
          ))}
        </SelectedColumn>
      </div>
    </PickerDialog>
  )
}

interface ChoiceButtonProps {
  mode: RuleMode
  active: boolean
  onClick: () => void
}

function ChoiceButton({ mode, active, onClick }: ChoiceButtonProps): React.JSX.Element {
  const include = mode === "include"
  const tone = include ? "text-[#15803D]" : "text-[#B91C1C]"
  const on = include ? "bg-[#E8F5E9]" : "bg-[#FDECEC]"
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${tone} ${active ? on : "hover:bg-[#F7F4F1]"}`}
    >
      {include ? "+ Include" : "⊘ Exclude"}
    </button>
  )
}
