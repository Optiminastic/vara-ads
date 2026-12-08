import Link from 'next/link'

import type { AdFormat, Placement, PlacementStatus } from '@prisma/client'
import { ArrowUpRight, Image as ImageIcon, Layers, PlaySquare, Smartphone } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { AD_FORMAT_LABELS } from '@/components/ssp/inventory/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { formatInr } from '@/lib/money'

const FORMAT_ICON: Record<AdFormat, LucideIcon> = {
  BANNER: ImageIcon,
  NATIVE: Layers,
  INTERSTITIAL: Smartphone,
  VIDEO: PlaySquare,
  IN_ARTICLE: Layers,
}

const FORMAT_TINT: Record<AdFormat, string> = {
  BANNER: 'bg-[#EAF1FF] text-[#1E40AF]',
  NATIVE: 'bg-[#F0E8FF] text-[#6D28D9]',
  INTERSTITIAL: 'bg-[#FFF3E8] text-[#C2410C]',
  VIDEO: 'bg-[#FFF1F2] text-[#B91C1C]',
  IN_ARTICLE: 'bg-[#FDF6E7] text-[#92600A]',
}

const STATUS_TINT: Record<PlacementStatus, string> = {
  LIVE: 'bg-[#E8F5E9] text-[#15803D] border-[#15803D]/20',
  PAUSED: 'bg-[#FFF3E8] text-[#C2410C] border-[#C2410C]/20',
  DRAFT: 'bg-[#F0ECE6] text-muted-foreground border-[rgba(55,50,47,0.12)]',
}

interface TopPlacementsCardProps {
  placements: Placement[]
}

interface PlacementRowProps {
  placement: Placement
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

function PlacementSummary({ placement }: PlacementRowProps): React.JSX.Element {
  return (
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
        <span className="text-[#37322F]/40">floor:</span>
        <span className="tabular-nums">
          {Number(placement.floorCpmMicros) > 0
            ? `${formatInr(Number(placement.floorCpmMicros))} CPM`
            : '—'}
        </span>
      </div>
    </div>
  )
}

function PlacementRow({ placement }: PlacementRowProps): React.JSX.Element {
  const Icon = FORMAT_ICON[placement.format]
  return (
    <li className="group transition-colors hover:bg-[#FAF8F5]">
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-3 px-3 py-2.5">
        <div
          className={`flex size-8 items-center justify-center rounded-md ${FORMAT_TINT[placement.format]} shrink-0`}
        >
          <Icon className="size-3.5" />
        </div>
        <PlacementSummary placement={placement} />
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

function NoPlacements(): React.JSX.Element {
  return (
    <div className="px-4 py-8 text-center">
      <p className="text-muted-foreground text-[11px]">
        No placements yet.{' '}
        <Link href="/dashboard/ads" className="text-[#37322F] underline hover:no-underline">
          Create your first
        </Link>
        .
      </p>
    </div>
  )
}

/** "Top placements": the publisher's five newest ad units. */
export function TopPlacementsCard({ placements }: TopPlacementsCardProps): React.JSX.Element {
  return (
    <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)] lg:col-span-2">
      <div className="flex items-center justify-between border-b border-[rgba(55,50,47,0.12)] px-3 py-2">
        <div>
          <h2 className="text-xs font-semibold text-[#37322F]">Top placements</h2>
          <p className="text-muted-foreground text-[10px]">Live inventory</p>
        </div>
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="h-6 gap-1 text-[10px] hover:bg-[#F0ECE6]"
        >
          <Link href="/dashboard/ads">
            View all <ArrowUpRight className="size-2.5" />
          </Link>
        </Button>
      </div>
      <CardContent className="p-0">
        {placements.length === 0 ? (
          <NoPlacements />
        ) : (
          <ul className="divide-y divide-[rgba(55,50,47,0.08)]">
            {placements.map(p => (
              <PlacementRow key={p.id} placement={p} />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
