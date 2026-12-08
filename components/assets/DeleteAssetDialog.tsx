'use client'

import { useState } from 'react'

import { toast } from 'sonner'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { archiveAsset } from '@/services/assets'

import type { LibraryAsset } from './types'

interface DeleteAssetDialogProps {
  asset: LibraryAsset | null
  onClose: () => void
  onDeleted: () => void
}

interface DeleteAssetState {
  busy: boolean
  confirm: (e: React.MouseEvent) => Promise<void>
}

function useDeleteAsset({ asset, onClose, onDeleted }: DeleteAssetDialogProps): DeleteAssetState {
  const [busy, setBusy] = useState(false)
  const confirm = async (e: React.MouseEvent): Promise<void> => {
    e.preventDefault()
    if (!asset) return
    setBusy(true)
    try {
      await archiveAsset(asset.id)
      toast.success('Asset removed', { description: asset.name })
      onDeleted()
      onClose()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not remove the asset')
    }
    setBusy(false)
  }
  return { busy, confirm }
}

/** Confirms removing an asset from the library. Ads already using it keep it. */
export function DeleteAssetDialog({
  asset,
  onClose,
  onDeleted,
}: DeleteAssetDialogProps): React.JSX.Element {
  const { busy, confirm } = useDeleteAsset({ asset, onClose, onDeleted })
  return (
    <AlertDialog
      open={asset !== null}
      onOpenChange={open => {
        if (!open && !busy) onClose()
      }}
    >
      <AlertDialogContent className="sm:max-w-[420px]">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-[14px] font-medium text-[#37322F]">
            Remove this asset?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-[12px]">
            <span className="font-medium text-[#37322F]">{asset?.name}</span> will no longer appear
            in your library. Ads that already use it are not affected.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-9 text-xs" disabled={busy}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            className="h-9 bg-[#B91C1C] text-xs hover:bg-[#991B1B]"
            disabled={busy}
            onClick={e => void confirm(e)}
          >
            {busy ? 'Removing…' : 'Remove'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
