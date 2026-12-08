'use client'

import { useState } from 'react'

import { InboxArrowDownIcon } from '@/icons'
import { ACCEPTED_FILES } from '@/lib/assetLibrary'

interface UploadDropzoneProps {
  disabled: boolean
  onFiles: (files: File[]) => void
}

interface DropzoneState {
  tone: string
  onDragOver: (e: React.DragEvent<HTMLLabelElement>) => void
  onDragLeave: () => void
  onDrop: (e: React.DragEvent<HTMLLabelElement>) => void
}

function useDropzone(disabled: boolean, onFiles: (files: File[]) => void): DropzoneState {
  const [over, setOver] = useState(false)
  const onDrop = (e: React.DragEvent<HTMLLabelElement>): void => {
    e.preventDefault()
    setOver(false)
    if (!disabled) onFiles(Array.from(e.dataTransfer.files))
  }
  const onDragOver = (e: React.DragEvent<HTMLLabelElement>): void => {
    e.preventDefault()
    setOver(true)
  }
  const tone = over
    ? 'border-[#37322F] bg-[#F0ECE6]'
    : 'border-[rgba(55,50,47,0.25)] bg-[#FAFAF8] hover:bg-[#F7F5F3]'
  return { tone, onDragOver, onDragLeave: () => setOver(false), onDrop }
}

/** Click-or-drop area for images, GIFs and videos. */
export function UploadDropzone({ disabled, onFiles }: UploadDropzoneProps): React.JSX.Element {
  const { tone, onDragOver, onDragLeave, onDrop } = useDropzone(disabled, onFiles)
  return (
    <label
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed px-4 py-7 text-center transition-colors ${tone} ${disabled ? 'pointer-events-none opacity-60' : ''}`}
    >
      <InboxArrowDownIcon className="size-5 text-[#37322F]/70" />
      <span className="text-[12px] font-medium text-[#37322F]">
        Drop files here or click to upload
      </span>
      <span className="text-muted-foreground text-[10px]">
        PNG, JPG, GIF, WebP up to 10 MB · MP4, WebM up to 25 MB
      </span>
      <input
        type="file"
        multiple
        accept={ACCEPTED_FILES}
        disabled={disabled}
        className="sr-only"
        onChange={e => {
          onFiles(Array.from(e.target.files ?? []))
          e.target.value = ''
        }}
      />
    </label>
  )
}
