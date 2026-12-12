'use client'

import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

/** Select value for "not tied to one ad group" (Radix Select can't use an empty value). */
export const WHOLE_CAMPAIGN = 'whole-campaign'

export interface AdGroupOption {
  id: string
  name: string
}

interface AdGroupFieldProps {
  value: string
  onChange: (adGroupId: string) => void
  adGroups: AdGroupOption[]
  disabled?: boolean
}

/** Which ad group of the campaign the ad belongs to (audit #23). */
export function AdGroupField({
  value,
  onChange,
  adGroups,
  disabled,
}: AdGroupFieldProps): React.JSX.Element {
  return (
    <div className="col-span-2 min-w-0 space-y-1">
      <Label className="text-[10px] tracking-widest uppercase">Ad group</Label>
      <Select
        value={value || WHOLE_CAMPAIGN}
        onValueChange={v => onChange(v === WHOLE_CAMPAIGN ? '' : v)}
        disabled={disabled ?? false}
      >
        <SelectTrigger className="h-8 w-full min-w-0 text-xs" aria-label="Ad group">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={WHOLE_CAMPAIGN} className="text-xs">
            Whole campaign (every ad group)
          </SelectItem>
          {adGroups.map(g => (
            <SelectItem key={g.id} value={g.id} className="text-xs">
              {g.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-muted-foreground text-[11px]">
        {adGroups.length === 0
          ? 'This campaign has no ad groups, so the ad serves campaign-wide.'
          : 'Pick an ad group to show this ad only to its audience.'}
      </p>
    </div>
  )
}
