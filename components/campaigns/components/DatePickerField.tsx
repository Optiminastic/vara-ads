'use client'

import { useState } from 'react'

import { Calendar } from '@/components/ui/calendar'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CalendarCheckIcon } from '@/icons'

import { FieldMessage } from './FieldMessage'

function toDate(str: string): Date | undefined {
  const [y, m, d] = str.split('-').map(Number)
  if (!y || !m || !d) return undefined
  return new Date(y, m - 1, d)
}

function toStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

interface DatePickerProps {
  label: string
  value: string
  onChange: (v: string) => void
  hint?: string
  placeholder?: string
  /** Shown in red under the field, which is outlined (audit #30). */
  error?: string | undefined
}

export function DatePickerField(p: DatePickerProps): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const selected = toDate(p.value)
  const display = selected
    ? selected.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : (p.placeholder ?? 'Pick a date')
  const border = p.error ? 'border-red-500' : 'border-input'
  const tone = selected ? 'text-[#37322F]' : 'text-muted-foreground'

  return (
    <div className="space-y-1">
      <Label className="text-[10px] tracking-widest uppercase">{p.label}</Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className={`bg-background hover:bg-accent hover:text-accent-foreground flex h-8 w-full items-center gap-2 rounded-md border px-2.5 text-xs transition-colors ${border} ${tone}`}
          >
            <CalendarCheckIcon className="text-muted-foreground size-3 shrink-0" />
            {display}
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={selected}
            onSelect={d => {
              p.onChange(d ? toStr(d) : '')
              setOpen(false)
            }}
          />
        </PopoverContent>
      </Popover>
      <FieldMessage error={p.error} hint={p.hint} />
    </div>
  )
}
