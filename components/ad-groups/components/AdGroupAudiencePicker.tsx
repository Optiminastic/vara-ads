'use client'

import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { NavAudiencesItemIcon } from '@/icons'

export interface AudienceOption {
  id: string
  name: string
}

interface Props {
  audiences: AudienceOption[]
  value: string
  onChange: (audienceId: string) => void
  /** Saves the form and goes to the create-audience page. */
  onCreateNew: () => void
}

const NONE = '__none'

interface PickerHeaderProps {
  onCreateNew: () => void
}

function PickerHeader({ onCreateNew }: PickerHeaderProps): React.JSX.Element {
  return (
    <div className="flex items-baseline justify-between">
      <Label className="text-[10px] tracking-widest uppercase">Saved audience</Label>
      <button
        type="button"
        onClick={onCreateNew}
        className="text-[11px] font-medium text-[#37322F] hover:underline"
      >
        + Create new audience
      </button>
    </div>
  )
}

/** Pick a saved audience for the ad group, or jump to create one. */
export function AdGroupAudiencePicker({
  audiences,
  value,
  onChange,
  onCreateNew,
}: Props): React.JSX.Element {
  return (
    <div className="space-y-1">
      <PickerHeader onCreateNew={onCreateNew} />
      <Select value={value || NONE} onValueChange={v => onChange(v === NONE ? '' : v)}>
        <SelectTrigger className="h-8 text-xs">
          <SelectValue placeholder="No audience (target everyone)" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NONE} className="text-muted-foreground text-xs">
            No audience (target everyone)
          </SelectItem>
          {audiences.map(a => (
            <SelectItem key={a.id} value={a.id} className="text-xs">
              <span className="flex items-center gap-1.5">
                <NavAudiencesItemIcon className="text-muted-foreground size-3" />
                {a.name}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-muted-foreground text-[10px]">
        {audiences.length === 0
          ? "No saved audiences yet. Create one and you'll return to this form."
          : "Use a saved audience's location, device, language and schedule rules."}
      </p>
    </div>
  )
}
