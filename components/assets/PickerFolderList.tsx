'use client'

import { Checkbox } from '@/components/ui/checkbox'
import { FolderFeatherIcon, NavAssetsItemIcon } from '@/icons'

import type { FolderFilter, LibraryFolder } from './types'

interface PickerFolderListProps {
  folders: LibraryFolder[]
  totalFiles: number
  browsing: FolderFilter
  chosen: string[]
  onBrowse: (folder: FolderFilter) => void
  onToggle: (folderId: string) => void
}

const ROW =
  'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12px] transition-colors'

function rowTone(active: boolean): string {
  return active
    ? 'bg-[#F0ECE6] font-medium text-[#37322F]'
    : 'text-[#37322F]/80 hover:bg-[rgba(55,50,47,0.04)]'
}

/** Folder column of the picker: tick a folder to give all of it, click its name to browse it. */
export function PickerFolderList(props: PickerFolderListProps): React.JSX.Element {
  const { folders, totalFiles, browsing, chosen, onBrowse, onToggle } = props
  return (
    <div className="flex flex-col gap-0.5">
      <button
        type="button"
        onClick={() => onBrowse(null)}
        className={`${ROW} ${rowTone(browsing === null)}`}
      >
        <NavAssetsItemIcon className="size-3.5 opacity-70" />
        <span className="flex-1 truncate">All files</span>
        <span className="text-muted-foreground text-[10px] tabular-nums">{totalFiles}</span>
      </button>
      <p className="text-muted-foreground px-2 pt-3 pb-1 text-[10px] font-medium tracking-widest uppercase">
        Folders
      </p>
      {folders.length === 0 && (
        <p className="text-muted-foreground px-2 text-[11px]">No folders yet.</p>
      )}
      {folders.map(f => (
        <div key={f.id} className={`${ROW} ${rowTone(browsing === f.id)}`}>
          <Checkbox
            checked={chosen.includes(f.id)}
            onCheckedChange={() => onToggle(f.id)}
            aria-label={`Use the whole ${f.name} folder`}
          />
          <button
            type="button"
            onClick={() => onBrowse(f.id)}
            className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
          >
            <FolderFeatherIcon className="size-3.5 shrink-0 opacity-70" />
            <span className="flex-1 truncate">{f.name}</span>
            <span className="text-muted-foreground text-[10px] tabular-nums">{f.assetCount}</span>
          </button>
        </div>
      ))}
    </div>
  )
}
