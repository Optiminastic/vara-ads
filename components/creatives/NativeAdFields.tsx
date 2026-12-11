'use client'

import { TextField } from '@/components/campaigns/components/form-fields'
import { type NativeDraft } from '@/lib/creativeDraft'

import { CreativeMediaField } from './CreativeMediaField'

interface Props {
  native: NativeDraft
  onChange: (patch: Partial<NativeDraft>) => void
}

type TextKey = 'headline' | 'description' | 'brandName' | 'ctaText'

const TEXT_FIELDS: {
  key: TextKey
  label: string
  max: number
  placeholder: string
  wide: boolean
}[] = [
  {
    key: 'headline',
    label: 'Headline',
    max: 50,
    placeholder: 'Mint your first NFT in minutes',
    wide: true,
  },
  {
    key: 'description',
    label: 'Description',
    max: 150,
    placeholder: 'One or two sentences about the offer',
    wide: true,
  },
  { key: 'brandName', label: 'Brand name', max: 30, placeholder: 'Acme', wide: false },
  { key: 'ctaText', label: 'Button text', max: 20, placeholder: 'Learn more', wide: false },
]

/** Headline, description, brand, button text and logo of a native ad (audit #26). */
export function NativeAdFields({ native, onChange }: Props): React.JSX.Element {
  return (
    <>
      {TEXT_FIELDS.map(f => (
        <TextField
          key={f.key}
          label={f.label}
          value={native[f.key]}
          onChange={v => onChange({ [f.key]: v })}
          placeholder={f.placeholder}
          hint={`${native[f.key].trim().length}/${f.max}`}
          span={f.wide ? 2 : 1}
        />
      ))}
      <CreativeMediaField
        label="Logo"
        link={native.logoUrl}
        uploadedName={native.logoName}
        accept="image/png,image/jpeg,image/gif,image/webp"
        onLink={url => onChange({ logoUrl: url, logoAssetId: '', logoName: '' })}
        onUploaded={f => onChange({ logoAssetId: f.id, logoName: f.name, logoUrl: '' })}
      >
        <p className="text-muted-foreground text-[10px]">
          A square image works best (at least 128×128).
        </p>
      </CreativeMediaField>
    </>
  )
}
