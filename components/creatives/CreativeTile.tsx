'use client'

import { AdPreview } from '@/components/ads/components/AdPreview'
import { StatusBadge } from '@/components/campaigns/components/StatusBadge'
import { Checkbox } from '@/components/ui/checkbox'

import type { CreativeOption } from './types'

interface CreativeTileProps {
  creative: CreativeOption
  checked: boolean
  locked: boolean
  onToggle: () => void
}

interface TileOverlayProps {
  creative: CreativeOption
  on: boolean
  locked: boolean
  onToggle: () => void
}

function TileOverlay({ creative, on, locked, onToggle }: TileOverlayProps): React.JSX.Element {
  return (
    <>
      <span className="absolute top-3 left-3 rounded bg-white/90 p-0.5 shadow-sm">
        <Checkbox
          checked={on}
          disabled={locked}
          onCheckedChange={onToggle}
          aria-label={`Select ${creative.name}`}
        />
      </span>
      {locked && (
        <span className="absolute top-3 right-3 rounded-full bg-[#37322F] px-1.5 py-px text-[9px] font-medium text-[#FAFAF8]">
          In this campaign
        </span>
      )}
    </>
  )
}

/** One selectable creative in the picker. Locked = already belongs to this campaign. */
export function CreativeTile({
  creative,
  checked,
  locked,
  onToggle,
}: CreativeTileProps): React.JSX.Element {
  const on = checked || locked
  const ring = on
    ? 'border-[#37322F] ring-1 ring-[#37322F]'
    : 'border-[rgba(55,50,47,0.12)] hover:border-[rgba(55,50,47,0.3)]'
  return (
    <label
      className={`relative flex flex-col gap-1.5 rounded-lg border bg-white p-2 transition-colors ${ring} ${locked ? 'cursor-default' : 'cursor-pointer'}`}
    >
      <AdPreview
        format={creative.format}
        assetUrl={creative.assetUrl}
        name={creative.name}
        width={creative.width}
        height={creative.height}
        compact
      />
      <span className="truncate text-[11px] font-medium text-[#37322F]" title={creative.name}>
        {creative.name}
      </span>
      <span className="text-muted-foreground flex items-center gap-1.5 text-[10px]">
        <span className="truncate" title={creative.campaignName}>
          {creative.campaignName}
        </span>
        <StatusBadge status={creative.campaignStatus} />
      </span>
      <span className="text-muted-foreground text-[10px]">
        {creative.format.toLowerCase()} · {creative.width}×{creative.height}
      </span>
      <TileOverlay creative={creative} on={on} locked={locked} onToggle={onToggle} />
    </label>
  )
}
