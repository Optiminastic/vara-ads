'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import type { AdFormat } from '@prisma/client'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { TriangleWarningIcon } from '@/icons'
import { createPlacement } from '@/services/ssp'

import { AD_FORMAT_LABELS, ALL_FORMATS, CreatePlacementSchema } from './types'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function NewPlacementDialog({ open, onOpenChange }: Props): React.JSX.Element {
  const router = useRouter()
  const [name, setName] = useState('')
  const [format, setFormat] = useState<AdFormat>('BANNER')
  const [width, setWidth] = useState<string>('970')
  const [height, setHeight] = useState<string>('250')
  const [floorInr, setFloorInr] = useState<string>('40')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const reset = (): void => {
    setName('')
    setFormat('BANNER')
    setWidth('970')
    setHeight('250')
    setFloorInr('40')
    setError(null)
  }

  const handleClose = (next: boolean): void => {
    if (!next) reset()
    onOpenChange(next)
  }

  const handleSubmit = async (): Promise<void> => {
    if (submitting) return
    setError(null)

    const requiresSize = format === 'BANNER'
    const parsed = CreatePlacementSchema.safeParse({
      name: name.trim(),
      format,
      width: requiresSize && width ? Number(width) : undefined,
      height: requiresSize && height ? Number(height) : undefined,
      floorCpmInr: Number(floorInr || '0'),
    })
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid input')
      return
    }

    setSubmitting(true)
    try {
      await createPlacement(parsed.data)
      router.refresh()
      handleClose(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create placement')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-[560px]">
        <DialogHeader className="border-b border-[rgba(55,50,47,0.12)] bg-[#FFFFFF] px-5 py-3.5">
          <DialogTitle className="text-[13px] font-medium tracking-tight text-[#37322F]">
            New placement
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-[11px]">
            Configure where ads will be served. You can change status later.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 p-5">
          <div className="space-y-1.5">
            <label className="text-muted-foreground text-[10px] tracking-widest uppercase">
              Slot name
            </label>
            <Input
              placeholder="homepage_top_970x250"
              value={name}
              onChange={e => setName(e.target.value)}
              className="h-8 font-mono text-xs"
            />
            <p className="text-muted-foreground text-[10px]">
              Letters, numbers, hyphens or underscores only. Used in your ad-tag.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-muted-foreground text-[10px] tracking-widest uppercase">
              Format
            </label>
            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
              {ALL_FORMATS.map(f => {
                const active = format === f
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFormat(f)}
                    className={`h-8 rounded-md border text-[11px] font-medium transition-colors ${
                      active
                        ? 'border-[#37322F] bg-[#37322F] text-white'
                        : 'border-[rgba(55,50,47,0.12)] bg-white text-[#37322F] hover:border-[rgba(55,50,47,0.32)]'
                    }`}
                  >
                    {AD_FORMAT_LABELS[f]}
                  </button>
                )
              })}
            </div>
          </div>

          {format === 'BANNER' && (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-muted-foreground text-[10px] tracking-widest uppercase">
                  Width (px)
                </label>
                <Input
                  type="number"
                  inputMode="numeric"
                  value={width}
                  onChange={e => setWidth(e.target.value)}
                  className="h-8 text-xs tabular-nums"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-muted-foreground text-[10px] tracking-widest uppercase">
                  Height (px)
                </label>
                <Input
                  type="number"
                  inputMode="numeric"
                  value={height}
                  onChange={e => setHeight(e.target.value)}
                  className="h-8 text-xs tabular-nums"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-muted-foreground text-[10px] tracking-widest uppercase">
              Floor price (₹ per 1,000 impressions)
            </label>
            <div className="relative">
              <span className="text-muted-foreground absolute top-1/2 left-2.5 -translate-y-1/2 text-xs">
                ₹
              </span>
              <Input
                type="number"
                inputMode="decimal"
                step="1"
                min="0"
                value={floorInr}
                onChange={e => setFloorInr(e.target.value)}
                className="h-8 pl-5 text-xs tabular-nums"
              />
            </div>
            <p className="text-muted-foreground text-[10px]">
              Bids below this floor will not be shown. Set 0 to accept any bid.
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-md border border-[#B91C1C]/30 bg-[#FEF2F2] p-2 text-[11px] text-[#991B1B]">
              <TriangleWarningIcon className="mt-0.5 size-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <DialogFooter className="border-t border-[rgba(55,50,47,0.12)] bg-[#FFFFFF] px-5 py-3">
          <Button variant="ghost" className="h-7 text-xs" onClick={() => handleClose(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={submitting}
            className="h-7 bg-[#37322F] text-xs text-white hover:bg-[#37322F]/90"
          >
            {submitting ? 'Creating…' : 'Create placement'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
