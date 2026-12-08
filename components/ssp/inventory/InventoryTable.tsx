'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'

import type { PlacementStatus } from '@prisma/client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { AssetsIcon, CopyIcon, EyeScannerIcon, PauseIcon, PlayIcon } from '@/icons'
import { formatInr } from '@/lib/money'
import { deletePlacement, updatePlacementStatus } from '@/services/ssp'

import { DeletePlacementDialog } from './DeletePlacementDialog'
import { AD_FORMAT_LABELS, type PlacementRow as Placement } from './types'

interface Props {
  placements: Placement[]
}

const STATUS_TINT: Record<PlacementStatus, string> = {
  LIVE: 'bg-[#E8F5E9] text-[#15803D] border-[#15803D]/20',
  PAUSED: 'bg-[#FFF3E8] text-[#C2410C] border-[#C2410C]/20',
  DRAFT: 'bg-[#F0ECE6] text-muted-foreground border-[rgba(55,50,47,0.12)]',
}

function formatFloor(micros: number): string {
  if (micros === 0) return '—'
  return `${formatInr(micros)} CPM`
}

function sizeLabel(p: Placement): string | null {
  if (p.format === 'IN_ARTICLE') return 'Fluid'
  if (p.format !== 'BANNER') return null
  if (!p.width || !p.height) return 'Responsive'
  return `${p.width}×${p.height}`
}

export function InventoryTable({ placements }: Props): React.JSX.Element {
  if (placements.length === 0) {
    return <EmptyState />
  }

  return (
    <Card className="gap-0 overflow-hidden border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <div className="flex items-center gap-1.5 border-b border-[rgba(55,50,47,0.12)] bg-[#FFFFFF] px-4 py-2.5">
        <AssetsIcon className="text-muted-foreground size-3" />
        <h3 className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">
          Ad units
        </h3>
        <Badge
          variant="outline"
          className="ml-1 h-4 border-[rgba(55,50,47,0.16)] bg-white/60 px-1.5 text-[9px] tabular-nums"
        >
          {placements.length}
        </Badge>
      </div>
      <ul className="divide-y divide-[rgba(55,50,47,0.08)]">
        {placements.map(p => (
          <PlacementRow key={p.id} placement={p} />
        ))}
      </ul>
    </Card>
  )
}

interface PlacementRowProps {
  placement: Placement
}

interface PlacementActions {
  pending: boolean
  error: string | null
  toggleStatus: () => Promise<void>
  handleDelete: () => Promise<void>
}

interface PlacementRowActionsProps {
  placement: Placement
  actions: PlacementActions
}

function usePlacementActions(placement: Placement): PlacementActions {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const toggleStatus = async (): Promise<void> => {
    setError(null)
    const next: PlacementStatus = placement.status === 'LIVE' ? 'PAUSED' : 'LIVE'
    try {
      await updatePlacementStatus(placement.id, next)
      startTransition(() => router.refresh())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status')
    }
  }

  const handleDelete = async (): Promise<void> => {
    setError(null)
    try {
      await deletePlacement(placement.id)
      startTransition(() => router.refresh())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete')
    }
  }

  return { pending, error, toggleStatus, handleDelete }
}

function PlacementRowActions({ placement, actions }: PlacementRowActionsProps): React.JSX.Element {
  const live = placement.status === 'LIVE'
  const StatusIcon = live ? PauseIcon : PlayIcon
  return (
    <div className="flex shrink-0 items-center gap-1">
      <Button asChild variant="ghost" className="h-7 gap-1 px-2 text-[11px] hover:bg-[#F0ECE6]">
        <Link href={`/dashboard/ads/units/${placement.id}`} aria-label={`View ${placement.name}`}>
          <EyeScannerIcon className="size-3.5" />
          View
        </Link>
      </Button>
      <Button asChild variant="ghost" className="h-7 gap-1 px-2 text-[11px] hover:bg-[#F0ECE6]">
        <Link
          href={`/dashboard/ads/units/${placement.id}/code`}
          aria-label={`Get code for ${placement.name}`}
        >
          <CopyIcon className="size-3.5" />
          Get code
        </Link>
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 hover:bg-[#F0ECE6]"
        onClick={() => void actions.toggleStatus()}
        disabled={actions.pending}
        title={live ? 'Pause' : 'Resume'}
      >
        <StatusIcon className="size-3.5 text-[#37322F]" />
      </Button>
      <DeletePlacementDialog
        name={placement.name}
        disabled={actions.pending}
        onConfirm={() => void actions.handleDelete()}
      />
    </div>
  )
}

function PlacementRow({ placement }: PlacementRowProps): React.JSX.Element {
  const actions = usePlacementActions(placement)
  const size = sizeLabel(placement)

  return (
    <li className="px-4 py-2.5 transition-colors hover:bg-[#F7F5F3]/60">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate font-mono text-[12px] font-medium text-[#37322F]">
              {placement.name}
            </span>
            <Badge
              variant="outline"
              className={`h-4 shrink-0 px-1.5 text-[9px] font-medium tracking-widest uppercase ${STATUS_TINT[placement.status]}`}
            >
              {placement.status}
            </Badge>
          </div>
          <div className="text-muted-foreground mt-1 flex flex-wrap items-center gap-1.5 text-[10px]">
            <span className="text-[#37322F]/60">{AD_FORMAT_LABELS[placement.format]}</span>
            {size && (
              <>
                <span>·</span>
                <span className="font-mono">{size}</span>
              </>
            )}
            <span>·</span>
            <span>floor {formatFloor(placement.floorCpmMicros)}</span>
          </div>
          {actions.error && <p className="mt-1 text-[10px] text-[#B91C1C]">{actions.error}</p>}
        </div>
        <PlacementRowActions placement={placement} actions={actions} />
      </div>
    </li>
  )
}

function EmptyState(): React.JSX.Element {
  return (
    <Card className="border-dashed border-[rgba(55,50,47,0.18)] bg-white/50">
      <div className="px-6 py-10 text-center">
        <div className="mx-auto mb-3 flex size-9 items-center justify-center rounded-full bg-[#F0ECE6]">
          <AssetsIcon className="text-muted-foreground size-4" />
        </div>
        <p className="text-xs font-medium text-[#37322F]">No ad units yet</p>
        <p className="text-muted-foreground mt-1 text-[11px]">
          Pick an ad type above to create your first ad unit.
        </p>
      </div>
    </Card>
  )
}
