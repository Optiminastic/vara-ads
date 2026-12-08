'use client'

import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { LabelInfoIcon } from '@/icons'

import { DISPLAY_MAX, DISPLAY_MIN } from './types'

export type SizeMode = 'responsive' | 'custom'

export interface DisplaySizeDraft {
  mode: SizeMode
  width: string
  height: string
}

interface AdSizeFieldProps {
  value: DisplaySizeDraft
  onChange: (patch: Partial<DisplaySizeDraft>) => void
}

interface CustomSizeInputsProps {
  value: DisplaySizeDraft
  onChange: (patch: Partial<DisplaySizeDraft>) => void
}

function CustomSizeInputs({ value, onChange }: CustomSizeInputsProps): React.JSX.Element {
  return (
    <div className="grid grid-cols-2 gap-3">
      {(['width', 'height'] as const).map(k => (
        <div key={k} className="space-y-1">
          <label htmlFor={`size-${k}`} className="text-[11px] text-[#37322F]">
            {k === 'width' ? 'Width' : 'Height'} (px)
          </label>
          <Input
            id={`size-${k}`}
            type="number"
            inputMode="numeric"
            min={DISPLAY_MIN}
            max={DISPLAY_MAX}
            value={value[k]}
            onChange={e => onChange({ [k]: e.target.value })}
            className="h-9 text-[13px] tabular-nums"
          />
        </div>
      ))}
      <p className="text-muted-foreground col-span-2 text-[10px]">
        Any size from {DISPLAY_MIN} to {DISPLAY_MAX} px. Common sizes: 300×250, 336×280, 728×90,
        160×600, 320×100.
      </p>
    </div>
  )
}

function ResponsiveNote(): React.JSX.Element {
  return (
    <div className="flex gap-2.5 rounded-lg bg-[#F4F1EC] p-3 text-[11.5px] leading-relaxed text-[#37322F]/80">
      <LabelInfoIcon className="mt-0.5 size-4 shrink-0" />
      <span>
        Responsive ads fit the space on your page, so they can look different from these examples.
      </span>
    </div>
  )
}

export function AdSizeField({ value, onChange }: AdSizeFieldProps): React.JSX.Element {
  return (
    <div className="space-y-3 px-5 py-4">
      <p className="text-[14px] font-medium text-[#37322F]">Ad size</p>
      <Select value={value.mode} onValueChange={mode => onChange({ mode: mode as SizeMode })}>
        <SelectTrigger aria-label="Ad size" className="h-10 w-full text-[13px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="responsive">Responsive</SelectItem>
          <SelectItem value="custom">Fixed (custom size)</SelectItem>
        </SelectContent>
      </Select>
      {value.mode === 'custom' ? (
        <CustomSizeInputs value={value} onChange={onChange} />
      ) : (
        <ResponsiveNote />
      )}
    </div>
  )
}
