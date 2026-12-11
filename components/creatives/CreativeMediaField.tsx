'use client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { UploadedFile } from '@/hooks/useCreativeUpload'

import { CreativeUploadButton } from './CreativeUploadButton'

interface Props {
  label: string
  /** The pasted link; empty when the file came from an upload. */
  link: string
  uploadedName: string
  accept: string
  /** False for HTML5 ads, which are pages, not files. */
  canUpload?: boolean
  onLink: (url: string) => void
  onUploaded: (file: UploadedFile) => void
  children?: React.ReactNode
}

/** A media input: paste a direct link, or upload a file into the Asset library (audit #27). */
export function CreativeMediaField(p: Props): React.JSX.Element {
  return (
    <div className="col-span-2 space-y-1">
      <Label className="text-[10px] tracking-widest uppercase">{p.label}</Label>
      <div className="flex gap-2">
        <Input
          type="url"
          value={p.uploadedName || p.link}
          readOnly={Boolean(p.uploadedName)}
          onChange={e => p.onLink(e.target.value)}
          onFocus={() => p.uploadedName && p.onLink('')}
          placeholder={p.canUpload === false ? 'https://…' : 'Paste a direct link, or upload'}
          className="h-8 text-xs"
        />
        {p.canUpload !== false && (
          <CreativeUploadButton label={p.label} accept={p.accept} onUploaded={p.onUploaded} />
        )}
      </div>
      {p.children}
    </div>
  )
}
