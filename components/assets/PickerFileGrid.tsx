'use client'

import { Checkbox } from '@/components/ui/checkbox'
import { formatDimensions, formatLabel } from '@/lib/assetLibrary'

import { AssetThumb } from './AssetThumb'
import type { LibraryAsset } from './types'

interface PickerFileGridProps {
  files: LibraryAsset[]
  chosenFiles: string[]
  chosenFolders: string[]
  onToggle: (assetId: string) => void
}

interface TileProps {
  file: LibraryAsset
  checked: boolean
  viaFolder: boolean
  onToggle: () => void
}

function FileTile({ file, checked, viaFolder, onToggle }: TileProps): React.JSX.Element {
  const ring =
    checked || viaFolder
      ? 'border-[#37322F] ring-1 ring-[#37322F]'
      : 'border-[rgba(55,50,47,0.12)] hover:border-[rgba(55,50,47,0.3)]'
  return (
    <label
      className={`relative flex cursor-pointer flex-col gap-1.5 rounded-lg border bg-white p-2 transition-colors ${ring} ${viaFolder ? 'cursor-default' : ''}`}
    >
      <AssetThumb asset={file} className="aspect-[4/3] w-full" />
      <span className="truncate text-[11px] text-[#37322F]" title={file.name}>
        {file.name}
      </span>
      <span className="text-muted-foreground text-[10px]">
        {formatLabel(file)} · {formatDimensions(file.width, file.height)}
      </span>
      <span className="absolute top-3 left-3 rounded bg-white/90 p-0.5 shadow-sm">
        <Checkbox
          checked={checked || viaFolder}
          disabled={viaFolder}
          onCheckedChange={onToggle}
          aria-label={`Select ${file.name}`}
        />
      </span>
      {viaFolder && (
        <span className="absolute top-3 right-3 rounded-full bg-[#37322F] px-1.5 py-px text-[9px] font-medium text-[#FAFAF8]">
          In folder
        </span>
      )}
    </label>
  )
}

/** Files of the folder being browsed; files already covered by a ticked folder are locked on. */
export function PickerFileGrid({
  files,
  chosenFiles,
  chosenFolders,
  onToggle,
}: PickerFileGridProps): React.JSX.Element {
  if (files.length === 0) {
    return <p className="text-muted-foreground py-12 text-center text-[11px]">No files here.</p>
  }
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
      {files.map(f => (
        <FileTile
          key={f.id}
          file={f}
          checked={chosenFiles.includes(f.id)}
          viaFolder={f.folderId !== null && chosenFolders.includes(f.folderId)}
          onToggle={() => onToggle(f.id)}
        />
      ))}
    </div>
  )
}
