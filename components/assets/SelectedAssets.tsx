'use client'

import Link from 'next/link'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { FolderFeatherIcon, NavAssetsItemIcon } from '@/icons'
import { isEmptySelection, selectedFiles } from '@/lib/assetSelection'

import { AssetLibraryChips } from './AssetLibraryChips'
import { useAssetLibraryData } from './AssetLibraryContext'
import { AssetPickerDialog } from './AssetPickerDialog'
import type { AssetSelection } from './types'

interface SelectedAssetsProps {
  value: AssetSelection
  onChange: (selection: AssetSelection) => void
  disabled?: boolean
}

function EmptyHint({ libraryEmpty }: { libraryEmpty: boolean }): React.JSX.Element {
  return (
    <div className="rounded-lg border border-dashed border-[rgba(55,50,47,0.18)] bg-white/50 py-5 text-center">
      <NavAssetsItemIcon className="text-muted-foreground mx-auto mb-1.5 size-4" />
      <p className="text-[11px] font-medium text-[#37322F]">No assets chosen</p>
      <p className="text-muted-foreground mt-0.5 text-[10px]">
        {libraryEmpty ? (
          <>
            Your library is empty.{' '}
            <Link href="/dashboard/assets" className="underline underline-offset-2">
              Upload assets
            </Link>{' '}
            first.
          </>
        ) : (
          'Pick whole folders or single files from your library.'
        )}
      </p>
    </div>
  )
}

/** Shows the chosen folders/files and opens the library picker. */
export function SelectedAssets({
  value,
  onChange,
  disabled = false,
}: SelectedAssetsProps): React.JSX.Element {
  const library = useAssetLibraryData()
  const [open, setOpen] = useState(false)
  const total = selectedFiles(value, library.assets).length
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-muted-foreground text-[11px]">
          {isEmptySelection(value)
            ? 'Nothing selected'
            : `${total} file${total === 1 ? '' : 's'} in total`}
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={disabled}
          onClick={() => setOpen(true)}
          className="h-7 gap-1 rounded-full border-[rgba(55,50,47,0.2)] px-3 text-[11px]"
        >
          <FolderFeatherIcon className="size-3" /> Choose from library
        </Button>
      </div>
      {isEmptySelection(value) ? (
        <EmptyHint libraryEmpty={library.assets.length === 0} />
      ) : (
        <AssetLibraryChips value={value} onChange={onChange} disabled={disabled} />
      )}
      <AssetPickerDialog open={open} value={value} onOpenChange={setOpen} onConfirm={onChange} />
    </div>
  )
}
