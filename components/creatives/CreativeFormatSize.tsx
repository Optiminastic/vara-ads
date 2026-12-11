'use client'

import type { CreativeFormat } from '@prisma/client'

import { SelectField } from '@/components/campaigns/components/form-fields'
import { type CreativeDraft, withFormat } from '@/lib/creativeDraft'
import { FORMAT_LABELS, FORMAT_SIZES, sizeLabel } from '@/lib/creatives'

interface Props {
  draft: CreativeDraft
  onChange: (patch: Partial<CreativeDraft>) => void
}

const FORMATS = Object.entries(FORMAT_LABELS).map(([value, label]) => ({
  value: value as CreativeFormat,
  label,
}))

/** Format and one of its standard sizes (audit #24). */
export function CreativeFormatSize({ draft, onChange }: Props): React.JSX.Element {
  const sizes = FORMAT_SIZES[draft.format].map(s => ({ value: s, label: sizeLabel(s) }))
  return (
    <>
      <SelectField
        label="Format"
        value={draft.format}
        onChange={v => onChange(withFormat(draft, v))}
        options={FORMATS}
      />
      <SelectField
        label="Size"
        value={draft.size}
        onChange={v => onChange({ size: v })}
        options={sizes}
      />
    </>
  )
}
