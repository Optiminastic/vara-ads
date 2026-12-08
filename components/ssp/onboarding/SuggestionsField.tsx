'use client'

import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

interface SuggestionsFieldProps {
  value: boolean | null
  error?: string | undefined
  onChange: (value: boolean) => void
}

const OPTIONS = [
  { value: 'yes', label: 'Yes, send me tips and performance suggestions' },
  { value: 'no', label: "No, I don't want tips and performance suggestions" },
]

function toRadioValue(value: boolean | null): string {
  if (value === null) return ''
  return value ? 'yes' : 'no'
}

export function SuggestionsField({
  value,
  error,
  onChange,
}: SuggestionsFieldProps): React.JSX.Element {
  const current = toRadioValue(value)
  return (
    <div className="space-y-2">
      <RadioGroup
        value={current}
        onValueChange={v => onChange(v === 'yes')}
        aria-label="Tips and suggestions"
        className="gap-3"
      >
        {OPTIONS.map(o => (
          <label
            key={o.value}
            className="flex w-fit cursor-pointer items-center gap-2.5 text-[13px] text-[#37322F]/80"
          >
            <RadioGroupItem value={o.value} aria-invalid={error ? true : undefined} />
            {o.label}
          </label>
        ))}
      </RadioGroup>
      {error && <p className="text-[12px] text-[#B91C1C]">{error}</p>}
    </div>
  )
}
