'use client'

import { useState } from 'react'

import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { BoxPlusIcon, FolderFeatherIcon, NavAssetsItemIcon, SearchIcon } from '@/icons'

import type { FolderFilter, LibraryFolder } from './types'

interface FolderPanelProps {
  folders: LibraryFolder[]
  totalCount: number
  selected: FolderFilter
  onSelect: (folder: FolderFilter) => void
  onCreate: () => void
}

interface RowProps {
  label: string
  count: number
  active: boolean
  icon: React.ElementType
  onClick: () => void
}

function FolderRow({ label, count, active, icon: Icon, onClick }: RowProps): React.JSX.Element {
  const tone = active
    ? 'bg-[#F0ECE6] text-[#37322F] font-medium'
    : 'text-[#37322F]/80 hover:bg-[rgba(55,50,47,0.04)]'
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'true' : undefined}
      className={`flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[12px] transition-colors ${tone}`}
    >
      <Icon className="size-3.5 shrink-0 opacity-70" />
      <span className="flex-1 truncate">{label}</span>
      <span className="text-muted-foreground text-[10px] tabular-nums">{count}</span>
    </button>
  )
}

interface FoldersHeadingProps {
  onCreate: () => void
}

function FoldersHeading({ onCreate }: FoldersHeadingProps): React.JSX.Element {
  return (
    <div className="flex items-center justify-between px-3 pt-3 pb-2">
      <span className="text-muted-foreground text-[11px] font-medium tracking-widest uppercase">
        Folders
      </span>
      <button
        type="button"
        onClick={onCreate}
        aria-label="New folder"
        title="New folder"
        className="flex size-6 items-center justify-center rounded-full text-[#37322F] transition-colors hover:bg-[rgba(55,50,47,0.08)]"
      >
        <BoxPlusIcon className="size-3.5" />
      </button>
    </div>
  )
}

interface FolderListProps {
  shown: LibraryFolder[]
  hasFolders: boolean
  selected: FolderFilter
  onSelect: (folder: FolderFilter) => void
}

function FolderList({ shown, hasFolders, selected, onSelect }: FolderListProps): React.JSX.Element {
  return (
    <div className="flex max-h-[420px] flex-col gap-0.5 overflow-y-auto px-2 pb-2">
      {shown.map(f => (
        <FolderRow
          key={f.id}
          label={f.name}
          count={f.assetCount}
          active={selected === f.id}
          icon={FolderFeatherIcon}
          onClick={() => onSelect(f.id)}
        />
      ))}
      {shown.length === 0 && (
        <p className="text-muted-foreground px-2.5 py-3 text-[11px]">
          {hasFolders ? 'No matching folders.' : 'No folders yet.'}
        </p>
      )}
    </div>
  )
}

/** Left column of the asset library: "All assets" plus the folder list. */
export function FolderPanel({
  folders,
  totalCount,
  selected,
  onSelect,
  onCreate,
}: FolderPanelProps): React.JSX.Element {
  const [query, setQuery] = useState('')
  const shown = folders.filter(f => f.name.toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <Card className="gap-0 self-start overflow-hidden border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <div className="border-b border-[rgba(55,50,47,0.12)] p-2">
        <FolderRow
          label="All assets"
          count={totalCount}
          active={selected === null}
          icon={NavAssetsItemIcon}
          onClick={() => onSelect(null)}
        />
      </div>
      <FoldersHeading onCreate={onCreate} />
      <div className="relative px-3 pb-2">
        <SearchIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-5 size-3 -translate-y-[calc(50%+4px)]" />
        <Input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search folders"
          aria-label="Search folders"
          className="h-8 pl-7 text-xs"
        />
      </div>
      <FolderList
        shown={shown}
        hasFolders={folders.length > 0}
        selected={selected}
        onSelect={onSelect}
      />
    </Card>
  )
}
