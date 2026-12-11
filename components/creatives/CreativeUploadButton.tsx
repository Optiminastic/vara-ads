'use client'

import { useRef } from 'react'

import { Button } from '@/components/ui/button'
import { type UploadedFile, useCreativeUpload } from '@/hooks/useCreativeUpload'
import { InboxArrowDownIcon } from '@/icons'

interface Props {
  label: string
  accept: string
  onUploaded: (file: UploadedFile) => void
}

/** Picks a file and uploads it to the Asset library (audit #27). */
export function CreativeUploadButton({ label, accept, onUploaded }: Props): React.JSX.Element {
  const input = useRef<HTMLInputElement>(null)
  const { uploading, upload } = useCreativeUpload()

  const onFile = async (file: File | undefined): Promise<void> => {
    if (!file) return
    const done = await upload(file)
    if (done) onUploaded(done)
  }

  return (
    <>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={uploading}
        onClick={() => input.current?.click()}
        className="h-8 shrink-0 gap-1 text-[11px]"
      >
        <InboxArrowDownIcon className="size-3" />
        {uploading ? 'Uploading…' : 'Upload'}
      </Button>
      <input
        ref={input}
        type="file"
        accept={accept}
        className="hidden"
        aria-label={`Upload ${label.toLowerCase()}`}
        onChange={e => {
          void onFile(e.target.files?.[0])
          e.target.value = ''
        }}
      />
    </>
  )
}
