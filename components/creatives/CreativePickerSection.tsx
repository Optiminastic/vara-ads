'use client'

import Link from 'next/link'
import { useState } from 'react'

import { AdPreview } from '@/components/ads/components/AdPreview'
import { Button } from '@/components/ui/button'
import { CircleXmarkIcon, NavAdsIcon } from '@/icons'

import { useCreativeOptions } from './CreativeOptionsContext'
import { CreativePickerDialog } from './CreativePickerDialog'
import type { CreativeOption } from './types'

interface CreativePickerSectionProps {
  value: string[]
  onChange: (ids: string[]) => void
  /** Creatives that already belong to this campaign: shown, not removable here. */
  lockedIds?: string[]
  disabled?: boolean
}

interface ThumbProps {
  creative: CreativeOption
  onRemove: (() => void) | null
}

function CreativeThumb({ creative, onRemove }: ThumbProps): React.JSX.Element {
  return (
    <div className="relative w-[120px]" title={`${creative.name} · ${creative.campaignName}`}>
      <AdPreview
        format={creative.format}
        assetUrl={creative.assetUrl}
        name={creative.name}
        compact
      />
      <p className="mt-1 truncate text-[10px] font-medium text-[#37322F]">{creative.name}</p>
      <p className="text-muted-foreground truncate text-[10px]">
        {onRemove ? creative.campaignName : 'Made in this campaign'}
      </p>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${creative.name}`}
          className="text-muted-foreground absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-white shadow-sm hover:text-[#37322F]"
        >
          <CircleXmarkIcon className="size-3" />
        </button>
      )}
    </div>
  )
}

interface EmptySelectionProps {
  noCreatives: boolean
}

function EmptySelection({ noCreatives }: EmptySelectionProps): React.JSX.Element {
  return (
    <div className="text-muted-foreground rounded-lg border border-dashed border-[rgba(55,50,47,0.18)] bg-white/50 py-5 text-center text-[10px]">
      {noCreatives ? (
        <>
          No creatives yet. Make one on the{' '}
          <Link href="/dashboard/ads" className="underline underline-offset-2">
            Creatives
          </Link>{' '}
          page.
        </>
      ) : (
        'Pick creatives you have already made.'
      )}
    </div>
  )
}

interface SectionHeaderProps {
  total: number
  disabled: boolean
  onOpen: () => void
}

function SectionHeader({ total, disabled, onOpen }: SectionHeaderProps): React.JSX.Element {
  return (
    <div className="flex items-center justify-between gap-2">
      <p className="text-muted-foreground text-[11px]">
        {total === 0 ? 'No creatives selected' : `${total} creative${total === 1 ? '' : 's'}`}
      </p>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={disabled}
        onClick={onOpen}
        className="h-7 gap-1 rounded-full border-[rgba(55,50,47,0.2)] px-3 text-[11px]"
      >
        <NavAdsIcon className="size-3" /> Choose creatives
      </Button>
    </div>
  )
}

interface SelectedThumbsProps {
  locked: CreativeOption[]
  chosen: CreativeOption[]
  onRemove: ((id: string) => void) | null
}

function SelectedThumbs({ locked, chosen, onRemove }: SelectedThumbsProps): React.JSX.Element {
  return (
    <div className="flex flex-wrap gap-3">
      {locked.map(c => (
        <CreativeThumb key={c.id} creative={c} onRemove={null} />
      ))}
      {chosen.map(c => (
        <CreativeThumb key={c.id} creative={c} onRemove={onRemove ? () => onRemove(c.id) : null} />
      ))}
    </div>
  )
}

/** Lists the campaign's creatives and opens the picker for existing ones. */
export function CreativePickerSection({
  value,
  onChange,
  lockedIds = [],
  disabled = false,
}: CreativePickerSectionProps): React.JSX.Element {
  const creatives = useCreativeOptions()
  const [open, setOpen] = useState(false)
  const locked = creatives.filter(c => lockedIds.includes(c.id))
  const chosen = creatives.filter(c => value.includes(c.id) && !lockedIds.includes(c.id))
  const total = locked.length + chosen.length
  return (
    <div className="space-y-2.5">
      <SectionHeader
        total={total}
        disabled={disabled || creatives.length === 0}
        onOpen={() => setOpen(true)}
      />
      {total === 0 ? (
        <EmptySelection noCreatives={creatives.length === 0} />
      ) : (
        <SelectedThumbs
          locked={locked}
          chosen={chosen}
          onRemove={disabled ? null : id => onChange(value.filter(v => v !== id))}
        />
      )}
      <CreativePickerDialog
        open={open}
        value={value}
        lockedIds={lockedIds}
        onOpenChange={setOpen}
        onConfirm={onChange}
      />
    </div>
  )
}
