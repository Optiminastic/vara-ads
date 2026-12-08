'use client'

import { CircleXmarkIcon, FolderFeatherIcon } from '@/icons'

import { useAssetLibraryData } from './AssetLibraryContext'
import { AssetThumb } from './AssetThumb'
import type { AssetSelection, LibraryAsset, LibraryFolder } from './types'

interface AssetLibraryChipsProps {
  value: AssetSelection
  onChange: (selection: AssetSelection) => void
  disabled: boolean
}

const REMOVE =
  'flex size-4 items-center justify-center rounded-full text-muted-foreground hover:bg-[rgba(55,50,47,0.1)] hover:text-[#37322F] disabled:opacity-40'

interface FolderChipsProps {
  folders: LibraryFolder[]
  disabled: boolean
  onRemove: (id: string) => void
}

function FolderChips({ folders, disabled, onRemove }: FolderChipsProps): React.JSX.Element {
  return (
    <div className="flex flex-wrap gap-1.5">
      {folders.map(f => (
        <span
          key={f.id}
          className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(55,50,47,0.15)] bg-white py-1 pr-1 pl-2.5 text-[11px] text-[#37322F]"
        >
          <FolderFeatherIcon className="size-3 opacity-70" />
          <span className="max-w-[160px] truncate font-medium">{f.name}</span>
          <span className="text-muted-foreground">
            · {f.assetCount} file{f.assetCount === 1 ? '' : 's'}
          </span>
          <button
            type="button"
            disabled={disabled}
            className={REMOVE}
            aria-label={`Remove folder ${f.name}`}
            onClick={() => onRemove(f.id)}
          >
            <CircleXmarkIcon className="size-3" />
          </button>
        </span>
      ))}
    </div>
  )
}

interface FileChipsProps {
  files: LibraryAsset[]
  disabled: boolean
  onRemove: (id: string) => void
}

function FileChips({ files, disabled, onRemove }: FileChipsProps): React.JSX.Element {
  return (
    <div className="flex flex-wrap gap-2">
      {files.map(a => (
        <div key={a.id} className="relative w-[72px]" title={a.name}>
          <AssetThumb asset={a} className="size-[72px]" />
          <p className="mt-0.5 truncate text-[10px] text-[#37322F]/80">{a.name}</p>
          <button
            type="button"
            disabled={disabled}
            aria-label={`Remove ${a.name}`}
            className={`${REMOVE} absolute -top-1 -right-1 bg-white shadow-sm`}
            onClick={() => onRemove(a.id)}
          >
            <CircleXmarkIcon className="size-3" />
          </button>
        </div>
      ))}
    </div>
  )
}

/** Chosen folders as chips and chosen single files as thumbnails, each removable. */
export function AssetLibraryChips({
  value,
  onChange,
  disabled,
}: AssetLibraryChipsProps): React.JSX.Element {
  const library = useAssetLibraryData()
  const folders = library.folders.filter(f => value.folderIds.includes(f.id))
  const files = library.assets.filter(a => value.assetIds.includes(a.id))
  const drop = (patch: Partial<AssetSelection>): void => onChange({ ...value, ...patch })
  return (
    <div className="space-y-2">
      {folders.length > 0 && (
        <FolderChips
          folders={folders}
          disabled={disabled}
          onRemove={id => drop({ folderIds: value.folderIds.filter(f => f !== id) })}
        />
      )}
      {files.length > 0 && (
        <FileChips
          files={files}
          disabled={disabled}
          onRemove={id => drop({ assetIds: value.assetIds.filter(a => a !== id) })}
        />
      )}
    </div>
  )
}
