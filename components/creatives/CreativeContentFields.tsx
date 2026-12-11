'use client'

import { useMediaCheck } from '@/hooks/useMediaCheck'
import { type CreativeDraft, type NativeDraft, libraryUrl } from '@/lib/creativeDraft'

import { CreativeFormatSize } from './CreativeFormatSize'
import { CreativeMediaField } from './CreativeMediaField'
import { CreativeMediaStatus } from './CreativeMediaStatus'
import { NativeAdFields } from './NativeAdFields'

interface Props {
  draft: CreativeDraft
  onChange: (patch: Partial<CreativeDraft>) => void
}

const IMAGE_TYPES = 'image/png,image/jpeg,image/gif,image/webp'

const MEDIA_LABEL: Record<CreativeDraft['format'], string> = {
  BANNER: 'Image',
  NATIVE: 'Main image',
  VIDEO: 'Video',
  HTML5: 'HTML5 ad link',
}

/** Format, size, the image or video, and native text: everything an ad shows (audit #24-#27). */
export function CreativeContentFields({ draft, onChange }: Props): React.JSX.Element {
  useMediaCheck(draft, checked => onChange({ checked }))
  const video = draft.format === 'VIDEO'
  const html5 = draft.format === 'HTML5'
  const setNative = (patch: Partial<NativeDraft>): void =>
    onChange({ native: { ...draft.native, ...patch } })

  return (
    <>
      <CreativeFormatSize draft={draft} onChange={onChange} />
      <CreativeMediaField
        label={MEDIA_LABEL[draft.format]}
        canUpload={!html5}
        link={draft.assetId ? '' : draft.assetUrl}
        uploadedName={draft.assetId ? draft.assetName : ''}
        accept={video ? 'video/mp4,video/webm' : IMAGE_TYPES}
        onLink={url => onChange({ assetUrl: url, assetId: '', assetName: '' })}
        onUploaded={f => {
          const url = libraryUrl(f.id)
          onChange({
            assetId: f.id,
            assetName: f.name,
            assetUrl: url,
            checked: { url, size: { width: f.width, height: f.height } },
          })
        }}
      >
        <CreativeMediaStatus draft={draft} />
      </CreativeMediaField>
      {draft.format === 'NATIVE' && <NativeAdFields native={draft.native} onChange={setNative} />}
    </>
  )
}
