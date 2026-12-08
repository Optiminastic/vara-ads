'use client'

import { Checkbox } from '@/components/ui/checkbox'

import { PublisherTermsBox } from './PublisherTermsBox'

interface TermsFieldProps {
  accepted: boolean
  error?: string | undefined
  onChange: (accepted: boolean) => void
}

export function TermsField({ accepted, error, onChange }: TermsFieldProps): React.JSX.Element {
  return (
    <div className="space-y-3">
      <PublisherTermsBox />
      <label className="flex w-fit cursor-pointer items-center gap-2 text-[13px] text-[#37322F]/80">
        <Checkbox
          checked={accepted}
          onCheckedChange={v => onChange(v === true)}
          aria-invalid={error ? true : undefined}
        />
        I have read and accept the agreement
      </label>
      {error && <p className="text-[12px] text-[#B91C1C]">{error}</p>}
    </div>
  )
}
