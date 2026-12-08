'use client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface ProfileTextFieldProps {
  id: string
  label: string
  value: string
  error?: string | undefined
  optional?: boolean
  inputProps?: React.ComponentProps<typeof Input>
  onChange: (value: string) => void
}

export function ProfileTextField({
  id,
  label,
  value,
  error,
  optional = false,
  inputProps,
  onChange,
}: ProfileTextFieldProps): React.JSX.Element {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-[11px] font-medium text-[#37322F]">
        {label}
        {optional && <span className="text-muted-foreground font-normal"> (optional)</span>}
      </Label>
      <Input
        id={id}
        value={value}
        onChange={e => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="h-9 bg-white text-sm"
        {...inputProps}
      />
      {error && (
        <p id={`${id}-error`} className="text-[11px] text-[#B91C1C]">
          {error}
        </p>
      )}
    </div>
  )
}
