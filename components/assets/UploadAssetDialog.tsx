'use client'

import { useEffect, useState } from 'react'

import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { type AssetUpload, useAssetUpload } from '@/hooks/useAssetUpload'
import { InboxArrowDownIcon } from '@/icons'

import { UploadDropzone } from './UploadDropzone'
import { UploadQueue } from './UploadQueue'
import type { LibraryFolder } from './types'

interface UploadAssetDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  folders: LibraryFolder[]
  defaultFolderId: string | null
  onNewFolder: () => void
  onUploaded: () => void
}

interface FolderFieldProps {
  folders: LibraryFolder[]
  value: string
  disabled: boolean
  missing: boolean
  onChange: (id: string) => void
  onNewFolder: () => void
}

function FolderField({
  folders,
  value,
  disabled,
  missing,
  onChange,
  onNewFolder,
}: FolderFieldProps): React.JSX.Element {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <Label className="text-[10px] tracking-widest uppercase">Folder *</Label>
        <button
          type="button"
          onClick={onNewFolder}
          disabled={disabled}
          className="text-[11px] font-medium text-[#37322F] underline underline-offset-2 disabled:opacity-50"
        >
          New folder
        </button>
      </div>
      <Select value={value} onValueChange={onChange} disabled={disabled || folders.length === 0}>
        <SelectTrigger aria-invalid={missing ? true : undefined} className="h-9 w-full text-xs">
          <SelectValue
            placeholder={folders.length === 0 ? 'Create a folder first' : 'Choose a folder…'}
          />
        </SelectTrigger>
        <SelectContent>
          {folders.map(f => (
            <SelectItem key={f.id} value={f.id} className="text-xs">
              {f.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {missing && <p className="text-[11px] text-[#B91C1C]">Choose a folder for these files.</p>}
    </div>
  )
}

interface UploadDialogState {
  upload: AssetUpload
  folder: string
  setFolderId: (id: string) => void
  tried: boolean
  queued: number
  close: (next: boolean) => void
  submit: () => Promise<void>
}

function useUploadDialog(props: UploadAssetDialogProps): UploadDialogState {
  const { onOpenChange, folders, defaultFolderId, onUploaded } = props
  const upload = useAssetUpload()
  const [folderId, setFolderId] = useState(defaultFolderId ?? '')
  const [tried, setTried] = useState(false)
  // Follow the library's current folder (also set right after "New folder").
  useEffect(() => {
    if (defaultFolderId) setFolderId(defaultFolderId)
  }, [defaultFolderId])
  const folder = folders.some(f => f.id === folderId) ? folderId : ''
  const queued = upload.items.filter(i => i.status === 'queued').length
  const close = (next: boolean): void => {
    if (upload.busy) return
    if (!next) {
      upload.clear()
      setTried(false)
    }
    onOpenChange(next)
  }
  const submit = async (): Promise<void> => {
    setTried(true)
    if (!folder || queued === 0) return
    const done = await upload.start(folder)
    if (done > 0) {
      toast.success(`${done} file${done > 1 ? 's' : ''} uploaded`)
      onUploaded()
    }
    // Everything went through: close. Otherwise stay open so failures are visible.
    if (done === queued) {
      upload.clear()
      setTried(false)
      onOpenChange(false)
    }
  }
  return { upload, folder, setFolderId, tried, queued, close, submit }
}

function UploadDialogHeader(): React.JSX.Element {
  return (
    <DialogHeader className="border-b border-[rgba(55,50,47,0.12)] bg-white px-5 py-3.5">
      <div className="flex items-center gap-1.5">
        <InboxArrowDownIcon className="size-4" />
        <DialogTitle className="text-[13px] font-medium tracking-tight text-[#37322F]">
          Upload creative assets
        </DialogTitle>
      </div>
      <DialogDescription className="text-muted-foreground text-[11px]">
        Images, GIFs and videos are checked before they can serve.
      </DialogDescription>
    </DialogHeader>
  )
}

function uploadLabel(busy: boolean, queued: number): string {
  if (busy) return 'Uploading…'
  return queued > 1 ? `Upload ${queued} files` : 'Upload'
}

interface UploadDialogFooterProps {
  upload: AssetUpload
  queued: number
  onCancel: () => void
  onSubmit: () => Promise<void>
}

function UploadDialogFooter({
  upload,
  queued,
  onCancel,
  onSubmit,
}: UploadDialogFooterProps): React.JSX.Element {
  return (
    <DialogFooter className="border-t border-[rgba(55,50,47,0.12)] bg-white px-5 py-3">
      <Button variant="outline" className="h-9 text-xs" onClick={onCancel} disabled={upload.busy}>
        {upload.items.some(i => i.status === 'done') ? 'Close' : 'Cancel'}
      </Button>
      <Button
        className="h-9 text-xs"
        onClick={() => void onSubmit()}
        disabled={upload.busy || queued === 0}
      >
        {uploadLabel(upload.busy, queued)}
      </Button>
    </DialogFooter>
  )
}

export function UploadAssetDialog(props: UploadAssetDialogProps): React.JSX.Element {
  const { open, folders, onNewFolder } = props
  const { upload, folder, setFolderId, tried, queued, close, submit } = useUploadDialog(props)
  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-[520px]">
        <UploadDialogHeader />
        <div className="flex flex-col gap-3 px-5 py-4">
          <FolderField
            folders={folders}
            value={folder}
            disabled={upload.busy}
            missing={tried && !folder}
            onChange={setFolderId}
            onNewFolder={onNewFolder}
          />
          <UploadDropzone disabled={upload.busy} onFiles={upload.add} />
          <UploadQueue items={upload.items} busy={upload.busy} onRemove={upload.remove} />
        </div>
        <UploadDialogFooter
          upload={upload}
          queued={queued}
          onCancel={() => close(false)}
          onSubmit={submit}
        />
      </DialogContent>
    </Dialog>
  )
}
