'use client'

import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

import { ACCOUNT_TYPES, type AccountType } from './types'

interface AccountTypeFieldProps {
  value: AccountType | ''
  error?: string | undefined
  onChange: (value: AccountType) => void
}

export function AccountTypeField({
  value,
  error,
  onChange,
}: AccountTypeFieldProps): React.JSX.Element {
  return (
    <div className="space-y-1.5">
      <Label className="text-[11px] font-medium text-[#37322F]">Account type</Label>
      <RadioGroup
        value={value}
        onValueChange={v => onChange(v as AccountType)}
        aria-label="Account type"
        className="grid gap-2 sm:grid-cols-2"
      >
        {ACCOUNT_TYPES.map(t => (
          <label
            key={t.value}
            className={`flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2.5 transition-colors ${
              value === t.value
                ? 'border-[#37322F] ring-1 ring-[#37322F]'
                : 'border-[rgba(55,50,47,0.14)] hover:border-[rgba(55,50,47,0.3)]'
            }`}
          >
            <RadioGroupItem
              value={t.value}
              className="mt-0.5"
              aria-invalid={error ? true : undefined}
            />
            <span>
              <span className="block text-[12px] font-medium text-[#37322F]">{t.label}</span>
              <span className="text-muted-foreground block text-[10px]">{t.hint}</span>
            </span>
          </label>
        ))}
      </RadioGroup>
      {error && <p className="text-[11px] text-[#B91C1C]">{error}</p>}
    </div>
  )
}
