'use client'

import { frequencyWindowOptions } from '@/lib/frequencyWindow'

import { SelectField } from './form-fields'

interface FrequencyWindowFieldProps {
  /** Hours as text, e.g. "24"; empty means no cap is set yet. */
  value: string
  onChange: (hours: string) => void
  /** False until a cap is entered: the window means nothing without one. */
  enabled: boolean
}

/** Picks the frequency cap's time window from a list instead of a free hours box. */
export function FrequencyWindowField({
  value,
  onChange,
  enabled,
}: FrequencyWindowFieldProps): React.JSX.Element {
  if (!enabled) {
    return (
      <div className="space-y-1">
        <span className="text-muted-foreground text-[10px] tracking-widest uppercase">Window</span>
        <p className="text-muted-foreground flex h-8 items-center text-[11px]">
          Set a maximum first
        </p>
      </div>
    )
  }
  const current = value || '24'
  return (
    <SelectField
      label="Window"
      value={current}
      onChange={onChange}
      options={frequencyWindowOptions(current)}
    />
  )
}
