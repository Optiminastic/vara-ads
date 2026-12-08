'use client'

import { Card, CardContent } from '@/components/ui/card'
import { NavAdsIcon } from '@/icons'

import { CreativePickerSection } from './CreativePickerSection'

interface CreativePickerCardProps {
  value: string[]
  onChange: (ids: string[]) => void
}

/** New-campaign card: reuse existing creatives; saved with the campaign. */
export function CreativePickerCard({
  value,
  onChange,
}: CreativePickerCardProps): React.JSX.Element {
  return (
    <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <CardContent className="space-y-3 p-4">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="flex size-4 items-center justify-center rounded-md bg-[#F0ECE6] text-[#37322F]">
              <NavAdsIcon className="size-2.5" />
            </span>
            <h3 className="text-muted-foreground text-[10px] font-semibold tracking-widest uppercase">
              Existing creatives
            </h3>
          </div>
          <p className="text-muted-foreground/80 mt-1 text-[10px]">
            Reuse creatives from the Creatives page, or add new ads below.
          </p>
        </div>
        <CreativePickerSection value={value} onChange={onChange} />
      </CardContent>
    </Card>
  )
}
