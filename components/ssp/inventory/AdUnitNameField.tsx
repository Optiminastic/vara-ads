'use client'

import { Input } from '@/components/ui/input'

interface AdUnitNameFieldProps {
  value: string
  onChange: (value: string) => void
}

const MAX = 80

export function AdUnitNameField({ value, onChange }: AdUnitNameFieldProps): React.JSX.Element {
  return (
    <div className="space-y-1 border-b border-[rgba(55,50,47,0.08)] px-5 py-4">
      <label htmlFor="adunit-name" className="text-[11px] font-medium text-[#37322F]">
        Ad unit name
      </label>
      <Input
        id="adunit-name"
        autoFocus
        maxLength={MAX}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="e.g. homepage_sidebar"
        className="h-10 font-mono text-[13px]"
      />
      <div className="text-muted-foreground flex justify-between text-[10px]">
        <span>Letters, numbers, _ or - only.</span>
        <span>
          {value.length} / {MAX}
        </span>
      </div>
    </div>
  )
}
