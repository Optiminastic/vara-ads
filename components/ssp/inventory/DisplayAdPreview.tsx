'use client'

import { useState } from 'react'

import type { DisplaySizeDraft } from './AdSizeField'
import { ExampleAd } from './ExampleAd'
import { ScaledBox } from './ScaledBox'

type Shape = 'square' | 'horizontal' | 'vertical'

interface DisplayAdPreviewProps {
  size: DisplaySizeDraft
  /** Label each example with its pixel size (used on the read-only view). */
  showSize?: boolean
}

const SHAPES: { value: Shape; label: string; icon: string }[] = [
  { value: 'square', label: 'Square', icon: 'h-3.5 w-3.5' },
  { value: 'horizontal', label: 'Horizontal', icon: 'h-2.5 w-4' },
  { value: 'vertical', label: 'Vertical', icon: 'h-4 w-2.5' },
]

const EXAMPLES: Record<Shape, [number, number][]> = {
  square: [
    [300, 250],
    [300, 250],
  ],
  horizontal: [
    [728, 90],
    [728, 90],
  ],
  vertical: [
    [300, 600],
    [300, 600],
  ],
}

const MAX = { width: 780, height: 640 }

interface ExampleProps {
  w: number
  h: number
  i: number
  showSize: boolean
}

function Example({ w, h, i, showSize }: ExampleProps): React.JSX.Element {
  return (
    <figure className="space-y-1.5">
      <figcaption className="text-muted-foreground text-[11px]">
        Example ad{showSize ? ` · ${w}×${h} px` : ''}
      </figcaption>
      <ScaledBox width={w} height={h} max={MAX}>
        <ExampleAd width={w} height={h} variant={i % 2 ? 'image' : 'text'} />
      </ScaledBox>
    </figure>
  )
}

interface ShapePickerProps {
  shape: Shape
  onChange: (shape: Shape) => void
}

function ShapePicker({ shape, onChange }: ShapePickerProps): React.JSX.Element {
  return (
    <div className="flex gap-2" role="group" aria-label="Preview shape">
      {SHAPES.map(s => (
        <button
          key={s.value}
          type="button"
          aria-pressed={shape === s.value}
          onClick={() => onChange(s.value)}
          className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12.5px] ${
            shape === s.value
              ? 'border-[#37322F] bg-[#37322F] text-white'
              : 'border-[rgba(55,50,47,0.18)] bg-white text-[#37322F] hover:border-[rgba(55,50,47,0.4)]'
          }`}
        >
          <span className={`rounded-[2px] border-[1.5px] border-current ${s.icon}`} />
          {s.label}
        </button>
      ))}
    </div>
  )
}

interface CustomExampleProps {
  size: DisplaySizeDraft
  showSize: boolean
}

function isValidCustomSize(w: number, h: number): boolean {
  return w >= 50 && h >= 50 && w <= 1200 && h <= 1200
}

function CustomExample({ size, showSize }: CustomExampleProps): React.JSX.Element {
  const w = Number(size.width)
  const h = Number(size.height)
  if (isValidCustomSize(w, h)) return <Example w={w} h={h} i={1} showSize={showSize} />
  return (
    <p className="text-muted-foreground text-[12px]">
      Enter a width and height between 50 and 1200 px to see your ad.
    </p>
  )
}

/** "Display ad preview": example ads in the chosen shape or custom size. */
export function DisplayAdPreview({
  size,
  showSize = false,
}: DisplayAdPreviewProps): React.JSX.Element {
  const [shape, setShape] = useState<Shape>('square')
  const custom = size.mode === 'custom'
  return (
    <div className="flex min-h-full flex-col p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[18px] font-medium tracking-tight text-[#37322F]">
          Display ad preview
        </h2>
        {!custom && <ShapePicker shape={shape} onChange={setShape} />}
      </div>
      <div
        className={`flex flex-1 items-center justify-center gap-8 py-8 ${!custom && shape === 'horizontal' ? 'flex-col' : 'flex-wrap'}`}
      >
        {custom ? (
          <CustomExample size={size} showSize={showSize} />
        ) : (
          EXAMPLES[shape].map(([ew, eh], i) => (
            <Example key={`${shape}-${i}`} w={ew} h={eh} i={i} showSize={showSize} />
          ))
        )}
      </div>
    </div>
  )
}
