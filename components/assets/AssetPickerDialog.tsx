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
import { NavAssetsItemIcon, SearchIcon } from '@/icons'
import { selectedFiles, toggleId } from '@/lib/assetSelection'

import { useAssetLibraryData } from './AssetLibraryContext'
import { PickerFileGrid } from './PickerFileGrid'
import { PickerFolderList } from './PickerFolderList'
import type { AssetSelection, FolderFilter, LibraryAsset } from './types'

interface AssetPickerDialogProps {
  open: boolean
  value: AssetSelection
  onOpenChange: (open: boolean) => void
  onConfirm: (selection: AssetSelection) => void
}

function summary(draft: AssetSelection, total: number): string {
  const f = draft.folderIds.length
  const a = draft.assetIds.length
  return `${f} folder${f === 1 ? '' : 's'} · ${a} file${a === 1 ? '' : 's'} · ${total} file${total === 1 ? '' : 's'} in total`
}

interface PickerDraft {
  draft: AssetSelection
  toggleFolder: (id: string) => void
  toggleFile: (id: string) => void
  browsing: FolderFilter
  setBrowsing: (folder: FolderFilter) => void
  query: string
  setQuery: (query: string) => void
  files: LibraryAsset[]
  total: number
}

function usePickerDraft(open: boolean, value: AssetSelection): PickerDraft {
  const library = useAssetLibraryData()
  const [draft, setDraft] = useState<AssetSelection>(value)
  const [browsing, setBrowsing] = useState<FolderFilter>(null)
  const [query, setQuery] = useState('')
  useEffect(() => {
    if (open) {
      setDraft(value)
      setQuery('')
    }
  }, [open, value])
  const files = useMemo(() => {
    const q = query.trim().toLowerCase()
    return library.assets.filter(
      a =>
        (browsing === null || a.folderId === browsing) && (!q || a.name.toLowerCase().includes(q)),
    )
  }, [library.assets, browsing, query])
  return {
    draft,
    browsing,
    setBrowsing,
    query,
    setQuery,
    files,
    toggleFolder: id => setDraft(d => ({ ...d, folderIds: toggleId(d.folderIds, id) })),
    toggleFile: id => setDraft(d => ({ ...d, assetIds: toggleId(d.assetIds, id) })),
    total: selectedFiles(draft, library.assets).length,
  }
}

function PickerHeader(): React.JSX.Element {
  return (
    <DialogHeader className="border-b border-[rgba(55,50,47,0.12)] bg-white px-5 py-3.5">
      <div className="flex items-center gap-1.5">
        <NavAssetsItemIcon className="size-4" />
        <DialogTitle className="text-[13px] font-medium tracking-tight text-[#37322F]">
          Choose from asset library
        </DialogTitle>
      </div>
      <DialogDescription className="text-muted-foreground text-[11px]">
        Tick a folder to use all of it (files added later are included), or pick single files.
      </DialogDescription>
    </DialogHeader>
  )
}

interface PickerSearchProps {
  query: string
  onChange: (query: string) => void
}

function PickerSearch({ query, onChange }: PickerSearchProps): React.JSX.Element {
  return (
    <div className="relative max-w-xs">
      <SearchIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3 -translate-y-1/2" />
      <Input
        value={query}
        onChange={e => onChange(e.target.value)}
        placeholder="Search files"
        aria-label="Search files"
        className="h-8 pl-7 text-xs"
      />
    </div>
  )
}

interface PickerFooterProps {
  summaryText: string
  onCancel: () => void
  onConfirm: () => void
}

function PickerFooter({ summaryText, onCancel, onConfirm }: PickerFooterProps): React.JSX.Element {
  return (
    <DialogFooter className="items-center border-t border-[rgba(55,50,47,0.12)] bg-white px-5 py-3 sm:justify-between">
      <span className="text-muted-foreground text-[11px]">{summaryText}</span>
      <div className="flex gap-2">
        <Button variant="outline" className="h-9 text-xs" onClick={onCancel}>
          Cancel
        </Button>
        <Button className="h-9 text-xs" onClick={onConfirm}>
          Use selection
        </Button>
      </div>
    </DialogFooter>
  )
}

interface PickerBodyProps {
  picker: PickerDraft
}

function PickerBody({ picker }: PickerBodyProps): React.JSX.Element {
  const library = useAssetLibraryData()
  const { draft, toggleFolder, toggleFile, browsing, setBrowsing, query, setQuery, files } = picker
  return (
    <div className="grid max-h-[60vh] grid-cols-1 md:grid-cols-[220px_1fr]">
      <div className="overflow-y-auto border-b border-[rgba(55,50,47,0.12)] bg-[#FAFAF8] p-2 md:border-r md:border-b-0">
        <PickerFolderList
          folders={library.folders}
          totalFiles={library.assets.length}
          browsing={browsing}
          chosen={draft.folderIds}
          onBrowse={setBrowsing}
          onToggle={toggleFolder}
        />
      </div>
      <div className="flex min-h-[320px] flex-col gap-3 overflow-y-auto p-3">
        <PickerSearch query={query} onChange={setQuery} />
        <PickerFileGrid
          files={files}
          chosenFiles={draft.assetIds}
          chosenFolders={draft.folderIds}
          onToggle={toggleFile}
        />
      </div>
    </div>
  )
}

/** Choose whole folders and/or single files from the asset library. */
export function AssetPickerDialog({
  open,
  value,
  onOpenChange,
  onConfirm,
}: AssetPickerDialogProps): React.JSX.Element {
  const picker = usePickerDraft(open, value)
  const { draft, total } = picker
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-[880px]">
        <PickerHeader />
        <PickerBody picker={picker} />
        <PickerFooter
          summaryText={summary(draft, total)}
          onCancel={() => onOpenChange(false)}
          onConfirm={() => {
            onConfirm(draft)
            onOpenChange(false)
          }}
        />
      </DialogContent>
    </Dialog>
  )
}
