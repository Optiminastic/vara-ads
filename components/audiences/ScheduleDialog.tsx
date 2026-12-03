"use client"

import { useState } from "react"
import { PickerDialog } from "./PickerDialog"
import { WEEKDAYS } from "./types"

type Schedule = number[][]

interface ScheduleDialogProps {
  open: boolean
  value: Schedule
  onClose: () => void
  onSave: (schedule: Schedule) => void
}

const HOURS = Array.from({ length: 24 }, (_, h) => h)
const range = (from: number, to: number): number[] => HOURS.filter((h) => h >= from && h < to)

const PRESETS: { label: string; build: () => Schedule }[] = [
  { label: "Any time", build: () => WEEKDAYS.map(() => []) },
  { label: "Business hours", build: () => WEEKDAYS.map((_, d) => (d < 5 ? range(9, 18) : [])) },
  { label: "Evenings", build: () => WEEKDAYS.map(() => range(18, 23)) },
  { label: "Weekends", build: () => WEEKDAYS.map((_, d) => (d >= 5 ? [...HOURS] : [])) },
]

function toggleHours(day: number[], hours: number[]): number[] {
  const allOn = hours.every((h) => day.includes(h))
  const next = allOn ? day.filter((h) => !hours.includes(h)) : [...new Set([...day, ...hours])]
  return next.sort((a, b) => a - b)
}

/** Day x hour grid. Nothing selected = ads may run at any time. */
export function ScheduleDialog({ open, value, onClose, onSave }: ScheduleDialogProps): React.JSX.Element {
  const [draft, setDraft] = useState<Schedule>(value)
  const setDay = (d: number, hours: number[]): void =>
    setDraft((s) => s.map((day, i) => (i === d ? toggleHours(day, hours) : day)))
  const setHourAllDays = (h: number): void => {
    const allOn = draft.every((day) => day.includes(h))
    setDraft((s) => s.map((day) => (allOn ? day.filter((x) => x !== h) : toggleHours(day.filter((x) => x !== h), [h]))))
  }

  return (
    <PickerDialog
      open={open}
      wide
      title="Select day and time schedule"
      description="Pick the hours (your local time) when ads for this audience may run. Click a day or hour label to toggle the whole row or column."
      onCancel={onClose}
      onConfirm={() => onSave(draft)}
    >
      <div className="mb-3 flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => setDraft(p.build())}
            className="h-7 rounded-full border border-[rgba(55,50,47,0.15)] bg-white px-3 text-[11px] font-medium text-[#37322F] hover:bg-[#F7F4F1]"
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="overflow-x-auto">
        <table className="border-separate border-spacing-0.5 text-[9px] text-muted-foreground">
          <thead>
            <tr>
              <th />
              {HOURS.map((h) => (
                <th key={h} className="w-5 font-normal">
                  <button type="button" onClick={() => setHourAllDays(h)} className="w-full hover:text-[#37322F]">{h}</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {WEEKDAYS.map((name, d) => (
              <tr key={name}>
                <th className="pr-2 text-left text-[10px] font-medium text-[#37322F]">
                  <button type="button" onClick={() => setDay(d, HOURS)} className="hover:underline">{name}</button>
                </th>
                {HOURS.map((h) => {
                  const on = draft[d]?.includes(h) ?? false
                  return (
                    <td key={h}>
                      <button
                        type="button"
                        aria-label={`${name} ${h}:00`}
                        aria-pressed={on}
                        onClick={() => setDay(d, [h])}
                        className={`block h-5 w-5 rounded-sm border ${on ? "border-[#37322F] bg-[#37322F]" : "border-[rgba(55,50,47,0.12)] bg-white hover:bg-[#F0EBE6]"}`}
                      />
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PickerDialog>
  )
}
