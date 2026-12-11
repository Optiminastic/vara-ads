'use client'

import { useState } from 'react'

import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CircleCheckIcon, XmarkIcon } from '@/icons'
import { COUNTRIES, countryName } from '@/lib/geo/geoData'
import { joinGeos, parseGeos } from '@/lib/geo/geoList'

interface CountryPickerProps {
  /** Comma-separated ISO codes, e.g. "IN, US". */
  value: string
  onChange: (value: string) => void
}

interface ChipProps {
  code: string
  onRemove: () => void
}

function CountryChip({ code, onRemove }: ChipProps): React.JSX.Element {
  return (
    <span className="inline-flex h-6 items-center gap-1 rounded-full border border-[rgba(55,50,47,0.16)] bg-white pr-1 pl-2.5 text-[11px] text-[#37322F]">
      {countryName(code)}
      <button
        type="button"
        aria-label={`Remove ${countryName(code)}`}
        onClick={onRemove}
        className="flex size-4 items-center justify-center rounded-full hover:bg-[#F0ECE6]"
      >
        <XmarkIcon className="size-2.5" />
      </button>
    </span>
  )
}

interface ListProps {
  selected: string[]
  toggle: (code: string) => void
}

function CountryList({ selected, toggle }: ListProps): React.JSX.Element {
  return (
    <Command>
      <CommandInput placeholder="Search countries…" className="h-8 text-xs" />
      <CommandList className="max-h-60">
        <CommandEmpty className="text-muted-foreground py-4 text-center text-xs">
          No country matches.
        </CommandEmpty>
        {COUNTRIES.map(c => (
          <CommandItem
            key={c.code}
            value={`${c.name} ${c.code}`}
            onSelect={() => toggle(c.code)}
            className="text-xs"
          >
            <span className="flex-1">{c.name}</span>
            <span className="text-muted-foreground text-[10px]">{c.code}</span>
            {selected.includes(c.code) && <CircleCheckIcon className="size-3 text-[#37322F]" />}
          </CommandItem>
        ))}
      </CommandList>
    </Command>
  )
}

/** Searchable multi-select of countries; nothing selected means worldwide. */
export function CountryPicker({ value, onChange }: CountryPickerProps): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const selected = parseGeos(value)
  const toggle = (code: string): void =>
    onChange(
      joinGeos(selected.includes(code) ? selected.filter(c => c !== code) : [...selected, code]),
    )

  return (
    <div className="space-y-1.5">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="text-muted-foreground flex h-8 w-full items-center justify-between rounded-md border border-[rgba(55,50,47,0.15)] bg-white px-3 text-left text-xs hover:border-[rgba(55,50,47,0.3)]"
          >
            {selected.length === 0 ? 'Worldwide · add countries' : 'Add or remove countries'}
            <span className="text-[9px]">▼</span>
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
          <CountryList selected={selected} toggle={toggle} />
        </PopoverContent>
      </Popover>
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selected.map(code => (
            <CountryChip key={code} code={code} onRemove={() => toggle(code)} />
          ))}
        </div>
      )}
    </div>
  )
}
