import { Card } from '@/components/ui/card'
import { EyeScannerIcon, TrashIcon } from '@/icons'
import { formatDimensions, formatKb, formatLabel } from '@/lib/assetLibrary'

import { AssetThumb } from './AssetThumb'
import type { LibraryAsset } from './types'

interface AssetsTableProps {
  assets: LibraryAsset[]
  /** Folder names by id; the Folder column is shown when this is set. */
  folderNames: Map<string, string> | null
  onPreview: (asset: LibraryAsset) => void
  onDelete: (asset: LibraryAsset) => void
}

const HEAD = 'px-3 py-2 text-left font-medium'
const ICON_BTN =
  'flex size-7 items-center justify-center rounded-full text-[#37322F]/70 hover:bg-[rgba(55,50,47,0.08)] hover:text-[#37322F] transition-colors'

interface RowProps {
  asset: LibraryAsset
  folder: string | null
  onPreview: () => void
  onDelete: () => void
}

interface RowActionsProps {
  name: string
  onPreview: () => void
  onDelete: () => void
}

function RowActions({ name, onPreview, onDelete }: RowActionsProps): React.JSX.Element {
  return (
    <div className="flex items-center justify-end gap-1">
      <button
        type="button"
        onClick={onPreview}
        className={ICON_BTN}
        aria-label={`Preview ${name}`}
        title="Preview"
      >
        <EyeScannerIcon className="size-3.5" />
      </button>
      <button
        type="button"
        onClick={onDelete}
        className={ICON_BTN}
        aria-label={`Delete ${name}`}
        title="Delete"
      >
        <TrashIcon className="size-3.5" />
      </button>
    </div>
  )
}

function AssetRowView({ asset, folder, onPreview, onDelete }: RowProps): React.JSX.Element {
  return (
    <tr className="border-t border-[rgba(55,50,47,0.08)] hover:bg-[rgba(55,50,47,0.02)]">
      <td className="px-3 py-2">
        <button type="button" onClick={onPreview} aria-label={`Preview ${asset.name}`}>
          <AssetThumb asset={asset} />
        </button>
      </td>
      <td className="max-w-[280px] truncate px-3 py-2 text-[#37322F]" title={asset.name}>
        {asset.name}
      </td>
      {folder !== null && (
        <td className="max-w-[160px] truncate px-3 py-2 text-[#37322F]/70">{folder}</td>
      )}
      <td className="px-3 py-2 text-[#37322F]/80 tabular-nums">
        {formatDimensions(asset.width, asset.height)}
      </td>
      <td className="px-3 py-2 text-[#37322F]/80 tabular-nums">{formatKb(asset.bytes)}</td>
      <td className="px-3 py-2 text-[#37322F]/80">{formatLabel(asset)}</td>
      <td className="px-3 py-2">
        <RowActions name={asset.name} onPreview={onPreview} onDelete={onDelete} />
      </td>
    </tr>
  )
}

interface TableHeadProps {
  showFolder: boolean
}

function TableHead({ showFolder }: TableHeadProps): React.JSX.Element {
  return (
    <thead className="text-muted-foreground bg-[#FAFAF9] text-[10px] tracking-widest uppercase">
      <tr>
        <th className={`${HEAD} w-[72px]`}>Preview</th>
        <th className={HEAD}>Name</th>
        {showFolder && <th className={HEAD}>Folder</th>}
        <th className={HEAD}>Dimensions</th>
        <th className={HEAD}>Size (KB)</th>
        <th className={HEAD}>Type</th>
        <th className={`${HEAD} text-right`}>
          <span className="sr-only">Actions</span>
        </th>
      </tr>
    </thead>
  )
}

function folderLabel(asset: LibraryAsset, folderNames: Map<string, string> | null): string | null {
  if (!folderNames) return null
  if (!asset.folderId) return '—'
  return folderNames.get(asset.folderId) ?? '—'
}

/** File assets of the current folder and tab. */
export function AssetsTable({
  assets,
  folderNames,
  onPreview,
  onDelete,
}: AssetsTableProps): React.JSX.Element {
  return (
    <Card className="gap-0 overflow-hidden border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <div className="overflow-x-auto">
        <table className="w-full text-[12px]">
          <TableHead showFolder={folderNames !== null} />
          <tbody>
            {assets.map(a => (
              <AssetRowView
                key={a.id}
                asset={a}
                onPreview={() => onPreview(a)}
                onDelete={() => onDelete(a)}
                folder={folderLabel(a, folderNames)}
              />
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
