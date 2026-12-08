'use client'

import { useState } from 'react'

import { ChevronDownIcon, XmarkIcon } from '@/icons'

import { SampleAd } from './SampleAd'
import type { PreviewDevice, SiteAdFormat } from './types'

interface AdOverlaysProps {
  formats: SiteAdFormat[]
  device: PreviewDevice
  /** Bumped to show the vignette again. */
  vignetteKey: number
}

interface AnchorProps {
  position: 'top' | 'bottom'
  device: PreviewDevice
}

/** Slide a collapsed anchor off its edge; nothing when it's open. */
function hiddenOffset(open: boolean, top: boolean): string {
  if (open) return ''
  return top ? '-translate-y-full' : 'translate-y-full'
}

function Anchor({ position, device }: AnchorProps): React.JSX.Element {
  const [open, setOpen] = useState(true)
  const top = position === 'top'
  const height = device === 'mobile' ? 'h-[56px]' : 'h-[96px]'
  return (
    <div
      className={`pointer-events-auto absolute inset-x-0 z-20 flex justify-center ${top ? 'top-0' : 'bottom-0'} ${hiddenOffset(open, top)} bg-white/95 shadow-[0_0_16px_rgba(0,0,0,0.18)] transition-transform`}
    >
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-label={open ? 'Collapse anchor ad' : 'Expand anchor ad'}
        className={`absolute left-1/2 flex h-5 w-10 -translate-x-1/2 items-center justify-center rounded-md bg-white shadow ${top ? '-bottom-5 rounded-t-none' : '-top-5 rounded-b-none'}`}
      >
        <ChevronDownIcon
          className={`size-3.5 transition-transform ${top === open ? 'rotate-180' : ''}`}
        />
      </button>
      <div className={`${height} w-full max-w-[728px] p-1.5`}>
        <SampleAd shape="banner" label={top ? 'Top anchor' : 'Bottom anchor'} />
      </div>
    </div>
  )
}

function Vignette(): React.JSX.Element | null {
  const [open, setOpen] = useState(true)
  if (!open) return null
  return (
    <div className="pointer-events-auto absolute inset-0 z-30 flex items-center justify-center bg-[#1F1C1A]/70 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-[340px] rounded-xl bg-white p-2 shadow-2xl">
        <div className="text-muted-foreground flex items-center justify-between px-1 pb-1.5 text-[10px]">
          <span>Advertisement</span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[#37322F] hover:bg-[#F0ECE6]"
          >
            Close <XmarkIcon className="size-3" />
          </button>
        </div>
        <div className="h-[280px]">
          <SampleAd shape="card" label="Vignette · full screen between pages" />
        </div>
      </div>
    </div>
  )
}

/** Sample ads drawn over the site preview for the formats that are on. */
export function AdOverlays({ formats, device, vignetteKey }: AdOverlaysProps): React.JSX.Element {
  const on = (f: SiteAdFormat): boolean => formats.includes(f)
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {on('TOP_ANCHOR') && <Anchor position="top" device={device} />}
      {on('IN_PAGE') && (
        <div className="pointer-events-auto absolute inset-x-0 top-[46%] z-10 flex justify-center px-4">
          <div
            className={`${device === 'mobile' ? 'h-[250px] w-[300px]' : 'h-[200px] w-full max-w-[640px]'} shadow-[0_8px_30px_rgba(0,0,0,0.25)]`}
          >
            <SampleAd shape="box" label="In-page · between your content" />
          </div>
        </div>
      )}
      {on('ANCHOR') && <Anchor position="bottom" device={device} />}
      {on('VIGNETTE') && <Vignette key={vignetteKey} />}
    </div>
  )
}
