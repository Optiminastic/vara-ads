'use client'

import { Card, CardContent } from '@/components/ui/card'
import { NavAssetsItemIcon } from '@/icons'

import { SelectedAssets } from './SelectedAssets'
import type { AssetSelection } from './types'

interface AssetPickerCardProps {
  value: AssetSelection
  onChange: (selection: AssetSelection) => void
  description: string
}

/** Form card (create flows): pick library folders/files; saved with the form. */
export function AssetPickerCard({
  value,
  onChange,
  description,
}: AssetPickerCardProps): React.JSX.Element {
  return (
    <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <CardContent className="space-y-3 p-4">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="flex size-4 items-center justify-center rounded-md bg-[#F0ECE6] text-[#37322F]">
              <NavAssetsItemIcon className="size-2.5" />
            </span>
            <h3 className="text-muted-foreground text-[10px] font-semibold tracking-widest uppercase">
              Assets from library
            </h3>
          </div>
          <p className="text-muted-foreground/80 mt-1 text-[10px]">{description}</p>
        </div>
        <SelectedAssets value={value} onChange={onChange} />
      </CardContent>
    </Card>
  )
}
