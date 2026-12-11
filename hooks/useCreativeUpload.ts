'use client'

import { useState } from 'react'

import { toast } from 'sonner'

import { readMediaSize } from '@/lib/mediaSize'
import { uploadAsset } from '@/services/assets'

export interface UploadedFile {
  id: string
  name: string
  width: number
  height: number
}

interface CreativeUpload {
  uploading: boolean
  upload: (file: File) => Promise<UploadedFile | null>
}

/** Uploads an ad's file into the Asset library (no folder) and returns its id and size (audit #27). */
export function useCreativeUpload(): CreativeUpload {
  const [uploading, setUploading] = useState(false)

  const upload = async (file: File): Promise<UploadedFile | null> => {
    setUploading(true)
    try {
      const size = await readMediaSize(file)
      if (!size) {
        toast.error("We couldn't read this file. Use a PNG, JPG, GIF, WebP or MP4.")
        return null
      }
      const id = await uploadAsset({ file, folderId: '', size })
      toast.success('Uploaded', { description: 'The file is also in your Asset library.' })
      return { id, name: file.name, width: size.width, height: size.height }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed')
      return null
    } finally {
      setUploading(false)
    }
  }

  return { uploading, upload }
}
