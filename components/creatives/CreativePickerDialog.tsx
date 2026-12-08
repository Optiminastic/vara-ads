'use client'

import { useEffect, useMemo, useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { NavAdsIcon, SearchIcon } from '@/icons'
import { toggleId } from '@/lib/assetSelection'

import { useCreativeOptions } from './CreativeOptionsContext'
import { CreativeTile } from './CreativeTile'
import type { CreativeOption } from './types'

interface CreativePickerDialogProps {
  open: boolean
  value: string[]
  lockedIds: string[]
  onOpenChange: (open: boolean) => void
  onConfirm: (ids: string[]) => void
}

function useDraft(open: boolean, value: string[]): [string[], (id: string) => void] {
  const [draft, setDraft] = useState<string[]>(value)
  useEffect(() => {
    if (open) setDraft(value)
  }, [open, value])
  return [draft, id => setDraft(d => toggleId(d, id))]
}

function useSearch(creatives: CreativeOption[]): {
  query: string
  setQuery: (q: string) => void
  shown: CreativeOption[]
} {
  const [query, setQuery] = useState('')
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return creatives.filter(
      c => !q || c.name.toLowerCase().includes(q) || c.campaignName.toLowerCase().includes(q),
    )
  }, [creatives, query])
  return { query, setQuery, shown }
}

function PickerHeader(): React.JSX.Element {
  return (
    <DialogHeader className="border-b border-[rgba(55,50,47,0.12)] bg-white px-5 py-3.5">
      <div className="flex items-center gap-1.5">
        <NavAdsIcon className="size-4" />
        <DialogTitle className="text-[13px] font-medium tracking-tight text-[#37322F]">
          Choose creatives
        </DialogTitle>
      </div>
      <DialogDescription className="text-muted-foreground text-[11px]">
        Reuse creatives you have already made. They stay in their original campaign too.
      </DialogDescription>
    </DialogHeader>
  )
}

interface SearchBoxProps {
  query: string
  setQuery: (q: string) => void
}

function SearchBox({ query, setQuery }: SearchBoxProps): React.JSX.Element {
  return (
    <div className="relative max-w-xs">
      <SearchIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3 -translate-y-1/2" />
      <Input
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="Search by creative or campaign"
        aria-label="Search creatives"
        className="h-8 pl-7 text-xs"
      />
    </div>
  )
}

interface PickerBodyProps {
  query: string
  setQuery: (q: string) => void
  shown: CreativeOption[]
  empty: boolean
  draft: string[]
  lockedIds: string[]
  toggle: (id: string) => void
}

function PickerBody({
  query,
  setQuery,
  shown,
  empty,
  draft,
  lockedIds,
  toggle,
}: PickerBodyProps): React.JSX.Element {
  return (
    <div className="flex max-h-[60vh] min-h-[320px] flex-col gap-3 overflow-y-auto p-4">
      <SearchBox query={query} setQuery={setQuery} />
      {shown.length === 0 ? (
        <p className="text-muted-foreground py-12 text-center text-[11px]">
          {empty ? 'No creatives yet.' : 'No matching creatives.'}
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {shown.map(c => (
            <CreativeTile
              key={c.id}
              creative={c}
              checked={draft.includes(c.id)}
              locked={lockedIds.includes(c.id)}
              onToggle={() => toggle(c.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

interface PickerFooterProps {
  draft: string[]
  onCancel: () => void
  onUse: () => void
}

function PickerFooter({ draft, onCancel, onUse }: PickerFooterProps): React.JSX.Element {
  return (
    <DialogFooter className="items-center border-t border-[rgba(55,50,47,0.12)] bg-white px-5 py-3 sm:justify-between">
      <span className="text-muted-foreground text-[11px]">
        {draft.length} creative{draft.length === 1 ? '' : 's'} selected
      </span>
      <div className="flex gap-2">
        <Button type="button" variant="outline" className="h-9 text-xs" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="button" className="h-9 text-xs" onClick={onUse}>
          Use selection
        </Button>
      </div>
    </DialogFooter>
  )
}

/** Choose existing creatives (from the Creatives page) for a campaign. */
export function CreativePickerDialog({
  open,
  value,
  lockedIds,
  onOpenChange,
  onConfirm,
}: CreativePickerDialogProps): React.JSX.Element {
  const creatives = useCreativeOptions()
  const [draft, toggle] = useDraft(open, value)
  const { query, setQuery, shown } = useSearch(creatives)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-[860px]">
        <PickerHeader />
        <PickerBody
          query={query}
          setQuery={setQuery}
          shown={shown}
          empty={creatives.length === 0}
          draft={draft}
          lockedIds={lockedIds}
          toggle={toggle}
        />
        <PickerFooter
          draft={draft}
          onCancel={() => onOpenChange(false)}
          onUse={() => {
            onConfirm(draft)
            onOpenChange(false)
          }}
        />
      </DialogContent>
    </Dialog>
  )
}
