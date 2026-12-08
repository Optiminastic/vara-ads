'use client'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { LabelInfoIcon } from '@/icons'

import { PAYOUT_COUNTRIES, type PayoutCountry } from './types'

interface PaymentCountryFieldProps {
  value: PayoutCountry
  onChange: (value: PayoutCountry) => void
}

export function PaymentCountryField({
  value,
  onChange,
}: PaymentCountryFieldProps): React.JSX.Element {
  return (
    <div className="space-y-3">
      <Select value={value} onValueChange={v => onChange(v as PayoutCountry)}>
        <SelectTrigger id="paymentCountry" className="h-11 w-full max-w-sm bg-white text-sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {PAYOUT_COUNTRIES.map(c => (
            <SelectItem key={c.code} value={c.code} className="text-sm">
              {c.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="flex max-w-sm gap-2.5 rounded-lg border border-[rgba(55,50,47,0.14)] bg-[#F7F5F2] px-3.5 py-3 text-[12px] leading-relaxed text-[#37322F]/75">
        <LabelInfoIcon className="mt-0.5 size-3.5 shrink-0" />
        <p>
          This is the country your bank account is in. Payouts are made in Indian rupees. Check
          it&apos;s correct: you can&apos;t change it later.
        </p>
      </div>
    </div>
  )
}
