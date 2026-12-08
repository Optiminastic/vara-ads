'use client'

import { useCallback, useState } from 'react'

import { fileProblem } from '@/lib/assetLibrary'
import { readMediaSize } from '@/lib/mediaSize'
import { uploadAsset } from '@/services/assets'

export type UploadStatus = 'queued' | 'uploading' | 'done' | 'error'

export interface UploadItem {
  key: string
  file: File
  status: UploadStatus
  error: string | null
}

export interface AssetUpload {
  items: UploadItem[]
  busy: boolean
  add: (files: Iterable<File>) => void
  remove: (key: string) => void
  clear: () => void
  start: (folderId: string) => Promise<number>
}

function toItem(file: File): UploadItem {
  const problem = fileProblem(file)
  const key = `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`
  return { key, file, status: problem ? 'error' : 'queued', error: problem }
}

async function sendOne(item: UploadItem, folderId: string): Promise<string | null> {
  try {
    const size = await readMediaSize(item.file)
    await uploadAsset({ file: item.file, folderId, size })
    return null
  } catch (err) {
    return err instanceof Error ? err.message : 'Upload failed'
  }
}

/** Queue of files for the upload dialog, uploaded one at a time. */
export function useAssetUpload(): AssetUpload {
  const [items, setItems] = useState<UploadItem[]>([])
  const [busy, setBusy] = useState(false)
  const patch = (key: string, next: Partial<UploadItem>): void =>
    setItems(list => list.map(i => (i.key === key ? { ...i, ...next } : i)))

  const start = useCallback(
    async (folderId: string): Promise<number> => {
      setBusy(true)
      let done = 0
      for (const item of items.filter(i => i.status === 'queued')) {
        patch(item.key, { status: 'uploading' })
        const error = await sendOne(item, folderId)
        patch(item.key, error ? { status: 'error', error } : { status: 'done', error: null })
        if (!error) done += 1
      }
      setBusy(false)
      return done
    },
    [items],
  )

  return {
    items,
    busy,
    add: files => setItems(list => [...list, ...Array.from(files, toItem)]),
    remove: key => setItems(list => list.filter(i => i.key !== key)),
    clear: () => setItems([]),
    start,
  }
}
