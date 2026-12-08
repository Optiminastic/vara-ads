'use client'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { formatDimensions, formatKb, formatLabel } from '@/lib/assetLibrary'

import type { LibraryAsset } from './types'

interface AssetPreviewDialogProps {
  asset: LibraryAsset | null
  onClose: () => void
}

interface PreviewMediaProps {
  asset: LibraryAsset | null
}

function PreviewMedia({ asset }: PreviewMediaProps): React.JSX.Element | null {
  if (!asset) return null
  if (asset.kind === 'video') {
    return (
      <video
        src={asset.fileUrl}
        controls
        autoPlay
        muted
        playsInline
        className="max-h-[64vh] max-w-full rounded-md"
      />
    )
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={asset.fileUrl}
      alt={asset.name}
      className="max-h-[64vh] max-w-full rounded-md object-contain"
    />
  )
}

/** Full-size look at one asset. */
export function AssetPreviewDialog({ asset, onClose }: AssetPreviewDialogProps): React.JSX.Element {
  return (
    <Dialog
      open={asset !== null}
      onOpenChange={open => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-[720px]">
        <DialogHeader className="border-b border-[rgba(55,50,47,0.12)] bg-white px-5 py-3.5">
          <DialogTitle className="truncate pr-6 text-[13px] font-medium tracking-tight text-[#37322F]">
            {asset?.name ?? 'Preview'}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-[11px]">
            {asset
              ? `${formatLabel(asset)} · ${formatDimensions(asset.width, asset.height)} · ${formatKb(asset.bytes)} KB`
              : ''}
          </DialogDescription>
        </DialogHeader>
        <div className="flex max-h-[70vh] items-center justify-center bg-[#F0ECE6] p-4">
          <PreviewMedia asset={asset} />
        </div>
      </DialogContent>
    </Dialog>
  )
}
