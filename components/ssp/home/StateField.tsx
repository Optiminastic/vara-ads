'use client'

import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { INDIAN_STATES } from './types'

interface StateFieldProps {
  value: string
  error?: string | undefined
  onChange: (value: string) => void
}

export function StateField({ value, error, onChange }: StateFieldProps): React.JSX.Element {
  return (
    <div className="space-y-1.5">
      <Label htmlFor="pp-state" className="text-[11px] font-medium text-[#37322F]">
        State
      </Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger
          id="pp-state"
          aria-invalid={error ? true : undefined}
          className="h-9 w-full bg-white text-sm"
        >
          <SelectValue placeholder="Choose your state" />
        </SelectTrigger>
        <SelectContent className="max-h-72">
          {INDIAN_STATES.map(s => (
            <SelectItem key={s} value={s} className="text-sm">
              {s}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <p className="text-[11px] text-[#B91C1C]">{error}</p>}
    </div>
  )
}
