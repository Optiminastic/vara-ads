'use client'

import { useState } from 'react'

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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { FolderFeatherIcon } from '@/icons'
import { type CreatedFolder, createAssetFolder } from '@/services/assets'

interface CreateFolderDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated: (folder: CreatedFolder) => void
}

const FORM_ID = 'create-asset-folder'

interface FolderForm {
  name: string
  error: string | null
  saving: boolean
  setName: (name: string) => void
  close: (next: boolean) => void
  submit: (e: React.FormEvent) => Promise<void>
}

function useFolderForm({
  onOpenChange,
  onCreated,
}: Omit<CreateFolderDialogProps, 'open'>): FolderForm {
  const [name, setNameRaw] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const close = (next: boolean): void => {
    if (saving) return
    if (!next) {
      setNameRaw('')
      setError(null)
    }
    onOpenChange(next)
  }
  const submit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Folder name is required')
      return
    }
    setSaving(true)
    try {
      const folder = await createAssetFolder(name.trim())
      toast.success('Folder created', { description: folder.name })
      onCreated(folder)
      setNameRaw('')
      onOpenChange(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create the folder')
    }
    setSaving(false)
  }
  const setName = (next: string): void => {
    setNameRaw(next)
    setError(null)
  }
  return { name, error, saving, setName, close, submit }
}

function FolderDialogHeader(): React.JSX.Element {
  return (
    <DialogHeader className="border-b border-[rgba(55,50,47,0.12)] bg-white px-5 py-3.5">
      <div className="flex items-center gap-1.5">
        <FolderFeatherIcon className="size-4" />
        <DialogTitle className="text-[13px] font-medium tracking-tight text-[#37322F]">
          Create new folder
        </DialogTitle>
      </div>
      <DialogDescription className="text-muted-foreground text-[11px]">
        Group creatives by campaign, brand or season.
      </DialogDescription>
    </DialogHeader>
  )
}

interface FolderDialogFooterProps {
  saving: boolean
  onCancel: () => void
}

function FolderDialogFooter({ saving, onCancel }: FolderDialogFooterProps): React.JSX.Element {
  return (
    <DialogFooter className="border-t border-[rgba(55,50,47,0.12)] bg-white px-5 py-3">
      <Button
        type="button"
        variant="outline"
        className="h-9 text-xs"
        onClick={onCancel}
        disabled={saving}
      >
        Cancel
      </Button>
      <Button type="submit" form={FORM_ID} className="h-9 text-xs" disabled={saving}>
        {saving ? 'Saving…' : 'Save'}
      </Button>
    </DialogFooter>
  )
}

export function CreateFolderDialog({
  open,
  onOpenChange,
  onCreated,
}: CreateFolderDialogProps): React.JSX.Element {
  const { name, error, saving, setName, close, submit } = useFolderForm({ onOpenChange, onCreated })
  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-[420px]">
        <FolderDialogHeader />
        <form id={FORM_ID} onSubmit={e => void submit(e)} className="space-y-1.5 px-5 py-4">
          <Label htmlFor="folder-name" className="text-[10px] tracking-widest uppercase">
            Folder name *
          </Label>
          <Input
            id="folder-name"
            autoFocus
            value={name}
            maxLength={60}
            aria-invalid={error ? true : undefined}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. Diwali sale"
            className="h-9 text-xs"
          />
          {error && <p className="text-[11px] text-[#B91C1C]">{error}</p>}
        </form>
        <FolderDialogFooter saving={saving} onCancel={() => close(false)} />
      </DialogContent>
    </Dialog>
  )
}
