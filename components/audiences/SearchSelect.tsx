"use client"

import { useState } from "react"
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CircleCheckIcon } from "@/icons"

export interface SearchOption {
  value: string
  label: string
}

interface SearchSelectProps {
  label: string
  placeholder: string
  value: string
  options: SearchOption[]
  disabled?: boolean
  onChange: (value: string) => void
}

/** Labelled dropdown with type-to-search (country / region / city). */
export function SearchSelect({ label, placeholder, value, options, disabled, onChange }: SearchSelectProps): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const current = options.find((o) => o.value === value)
  return (
    <div className="space-y-1">
      <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">{label}</span>
      <Popover open={open} onOpenChange={setOpen} modal>
        <PopoverTrigger asChild>
          <button
            type="button"
            disabled={disabled}
            className="flex h-9 w-full items-center justify-between rounded-md border border-[rgba(55,50,47,0.15)] bg-white px-3 text-left text-xs text-[#37322F] hover:border-[rgba(55,50,47,0.3)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className={current ? "" : "text-muted-foreground"}>{current?.label ?? placeholder}</span>
            <span className="text-[9px] text-muted-foreground">▼</span>
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
          <Command>
            <CommandInput placeholder="Search…" className="h-8 text-xs" />
            <CommandList className="max-h-60">
              <CommandEmpty className="py-4 text-center text-xs text-muted-foreground">No match.</CommandEmpty>
              {options.map((o) => (
                <CommandItem
                  key={o.value}
                  value={o.label}
                  onSelect={() => { onChange(o.value); setOpen(false) }}
                  className="text-xs"
                >
                  <span className="flex-1">{o.label}</span>
                  {o.value === value && <CircleCheckIcon className="size-3 text-[#37322F]" />}
                </CommandItem>
              ))}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  )
}
