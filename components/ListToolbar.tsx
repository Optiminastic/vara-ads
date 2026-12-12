'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useListParams } from '@/hooks/useListParams'
import { InboxArrowDownIcon, SearchIcon } from '@/icons'
import { type CsvTable, downloadCsv } from '@/lib/csv'
import type { ListFilter, ListOption } from '@/lib/listFilters'

const FIELD =
  'h-8 rounded-full border border-[rgba(55,50,47,0.16)] bg-white/60 py-0 text-xs leading-none text-[#37322F] shadow-[0_1px_0_rgba(255,255,255,0.6)] transition-colors hover:bg-white focus:ring-0 focus-visible:border-[rgba(55,50,47,0.3)] focus-visible:ring-0 md:text-xs'

interface Props {
  /** What the search box looks in, e.g. "ad groups". */
  searchLabel: string
  filters: ListFilter[]
  sort: ListOption[]
  csv: CsvTable
}

interface ParamSelectProps {
  label: string
  value: string
  options: ListOption[]
  onChange: (v: string) => void
}

function ParamSelect({ label, value, options, onChange }: ParamSelectProps): React.JSX.Element {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className={`${FIELD} w-40 gap-1 pr-2 pl-3`}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map(o => (
          <SelectItem key={o.value} value={o.value} className="text-xs">
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

interface SearchBoxProps {
  label: string
  value: string
  onChange: (v: string) => void
}

function SearchBox({ label, value, onChange }: SearchBoxProps): React.JSX.Element {
  return (
    <div className="relative">
      <SearchIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-3 -translate-y-1/2" />
      <Input
        type="search"
        aria-label={`Search ${label}`}
        placeholder="Search…"
        defaultValue={value}
        onChange={e => onChange(e.target.value)}
        className={`${FIELD} w-40 pr-3 pl-8`}
      />
    </div>
  )
}

/** Search, filters, sort and CSV export: the same toolbar on every list page (audit #45). */
export function ListToolbar({ searchLabel, filters, sort, csv }: Props): React.JSX.Element {
  const p = useListParams()
  const sortDefault = sort[0]?.value ?? ''
  return (
    <div
      role="toolbar"
      aria-label="List filters"
      className="flex flex-wrap items-center justify-end gap-2"
    >
      <SearchBox label={searchLabel} value={p.get('q', '')} onChange={p.setSearch} />
      {filters.map(f => (
        <ParamSelect
          key={f.param}
          label={f.label}
          value={p.get(f.param, 'all')}
          options={f.options}
          onChange={v => p.set(f.param, v)}
        />
      ))}
      <ParamSelect
        label="Sort"
        value={p.get('sort', sortDefault)}
        options={sort}
        onChange={v => p.set('sort', v === sortDefault ? '' : v)}
      />
      <Button
        variant="outline"
        size="sm"
        onClick={() => downloadCsv(csv)}
        className={`${FIELD} gap-1.5 px-3.5`}
      >
        <InboxArrowDownIcon className="size-3" />
        Export
      </Button>
    </div>
  )
}
