import type { AdFormat, Placement, PlacementStatus } from '@prisma/client'

import { AD_FORMAT_LABELS } from '@/components/ssp/inventory/types'
import { Badge } from '@/components/ui/badge'
import { ImageSparkleIcon, PhoneIcon, PlayIcon, VersionsIcon } from '@/icons'
import { formatInr } from '@/lib/money'

const FORMAT_ICON: Record<AdFormat, typeof PlayIcon> = {
  BANNER: ImageSparkleIcon,
  NATIVE: VersionsIcon,
  INTERSTITIAL: PhoneIcon,
  VIDEO: PlayIcon,
}

const FORMAT_TINT: Record<AdFormat, string> = {
  BANNER: 'bg-[#EAF1FF] text-[#1E40AF]',
  NATIVE: 'bg-[#F0E8FF] text-[#6D28D9]',
  INTERSTITIAL: 'bg-[#FFF3E8] text-[#C2410C]',
  VIDEO: 'bg-[#FFF1F2] text-[#B91C1C]',
}

const STATUS_TINT: Record<PlacementStatus, string> = {
  LIVE: 'bg-[#E8F5E9] text-[#15803D] border-[#15803D]/20',
  PAUSED: 'bg-[#FFF3E8] text-[#C2410C] border-[#C2410C]/20',
  DRAFT: 'bg-[#F0ECE6] text-muted-foreground border-[rgba(55,50,47,0.12)]',
}

interface DashboardPlacementRowProps {
  placement: Placement
}

function sizeLabel(p: Placement): string {
  return p.width && p.height ? `${p.width}×${p.height}` : 'Responsive'
}

export function DashboardPlacementRow({
  placement,
}: DashboardPlacementRowProps): React.JSX.Element {
  const Icon = FORMAT_ICON[placement.format]
  const floorMicros = Number(placement.floorCpmMicros)
  return (
    <li className="group transition-colors hover:bg-[#FAF8F5]">
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-3 px-3 py-2.5">
        <div
          className={`flex size-8 items-center justify-center rounded-md ${FORMAT_TINT[placement.format]} shrink-0`}
        >
          <Icon className="size-3.5" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="truncate font-mono text-xs font-medium text-[#37322F]">
              {placement.name}
            </span>
            <Badge
              variant="outline"
              className="text-muted-foreground h-3.5 shrink-0 border-[rgba(55,50,47,0.16)] bg-white/60 px-1 text-[8px] font-medium tracking-widest uppercase"
            >
              {AD_FORMAT_LABELS[placement.format]}
            </Badge>
          </div>
          <div className="text-muted-foreground mt-1 flex items-center gap-1.5 text-[10px]">
            <span className="font-mono">{sizeLabel(placement)}</span>
            <span>·</span>
            <span>floor {floorMicros > 0 ? `${formatInr(floorMicros)} CPM` : 'none'}</span>
          </div>
        </div>
        <div className="hidden grid-cols-3 items-center gap-4 text-right md:grid">
          <Stat label="eCPM" value="—" />
          <Stat label="Impr." value="—" />
          <Stat label="Fill" value="—" />
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Badge
            className={`h-4 px-1.5 text-[8px] font-medium tracking-widest uppercase ${STATUS_TINT[placement.status]}`}
            variant="outline"
          >
            {placement.status}
          </Badge>
        </div>
      </div>
    </li>
  )
}

interface StatProps {
  label: string
  value: string
}

function Stat({ label, value }: StatProps): React.JSX.Element {
  return (
    <div className="flex flex-col items-end leading-none">
      <span className="text-muted-foreground/80 text-[9px] tracking-widest uppercase">{label}</span>
      <span className="mt-1 text-[11px] font-medium text-[#37322F] tabular-nums">{value}</span>
    </div>
  )
}
