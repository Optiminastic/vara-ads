"use client"

import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { NavAudiencesItemIcon } from "@/icons"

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

const NONE = "__none"

/** Pick a saved audience for the ad group, or jump to create one. */
export function AdGroupAudiencePicker({ audiences, value, onChange, onCreateNew }: Props): React.JSX.Element {
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between">
        <Label className="text-[10px] uppercase tracking-widest">Saved audience</Label>
        <button
          type="button"
          onClick={onCreateNew}
          className="text-[11px] font-medium text-[#37322F] hover:underline"
        >
          + Create new audience
        </button>
      </div>
      <Select value={value || NONE} onValueChange={(v) => onChange(v === NONE ? "" : v)}>
        <SelectTrigger className="h-8 text-xs">
          <SelectValue placeholder="No audience (target everyone)" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NONE} className="text-xs text-muted-foreground">No audience (target everyone)</SelectItem>
          {audiences.map((a) => (
            <SelectItem key={a.id} value={a.id} className="text-xs">
              <span className="flex items-center gap-1.5">
                <NavAudiencesItemIcon className="size-3 text-muted-foreground" />
                {a.name}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-[10px] text-muted-foreground">
        {audiences.length === 0
          ? "You have no saved audiences yet — create one and you'll come straight back here."
          : "Use a saved audience's location, device, language and schedule rules."}
      </p>
    </div>
  )
}
