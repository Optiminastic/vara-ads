'use client'

import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { adFontFace } from '@/lib/adFontFaces'

import { ColorField } from './ColorField'
import { AD_FONTS, type AdFont, type InArticleStyle } from './types'

interface InArticleStyleFieldsProps {
  look: InArticleStyle
  optimized: boolean
  onLook: (patch: Partial<InArticleStyle>) => void
  onOptimized: (on: boolean) => void
}

const COLORS: { key: 'titleColor' | 'descriptionColor' | 'backgroundColor'; label: string }[] = [
  { key: 'titleColor', label: 'Title' },
  { key: 'descriptionColor', label: 'Description' },
  { key: 'backgroundColor', label: 'Background' },
]

interface FontFieldProps {
  font: AdFont
  onLook: (patch: Partial<InArticleStyle>) => void
}

interface OptimizedToggleProps {
  optimized: boolean
  onOptimized: (on: boolean) => void
}

function FontField({ font, onLook }: FontFieldProps): React.JSX.Element {
  return (
    <div className="space-y-1.5">
      <label className="text-[11px] font-medium text-[#37322F]">Font</label>
      <Select value={font} onValueChange={next => onLook({ font: next as AdFont })}>
        <SelectTrigger
          aria-label="Font"
          className="h-10 w-full text-[14px]"
          style={adFontFace(font)}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="max-h-72">
          {AD_FONTS.map(f => (
            <SelectItem
              key={f.value}
              value={f.value}
              className="py-2 text-[14px]"
              style={adFontFace(f.value)}
            >
              {f.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

function OptimizedToggle({ optimized, onOptimized }: OptimizedToggleProps): React.JSX.Element {
  return (
    <label className="flex items-center justify-between gap-3 border-t border-[rgba(55,50,47,0.08)] pt-4 text-[13px] text-[#37322F]">
      <span>
        Varaads-optimized styles
        <span className="text-muted-foreground block text-[10.5px]">
          Changing a style above turns this off. Tick it to go back to our look.
        </span>
      </span>
      <Checkbox
        checked={optimized}
        onCheckedChange={v => onOptimized(v === true)}
        aria-label="Varaads-optimized styles"
      />
    </label>
  )
}

export function InArticleStyleFields({
  look,
  optimized,
  onLook,
  onOptimized,
}: InArticleStyleFieldsProps): React.JSX.Element {
  return (
    <>
      <FontField font={look.font} onLook={onLook} />
      {COLORS.map(c => (
        <ColorField
          key={c.key}
          id={`style-${c.key}`}
          label={c.label}
          value={look[c.key]}
          onChange={v => onLook({ [c.key]: v })}
        />
      ))}
      <OptimizedToggle optimized={optimized} onOptimized={onOptimized} />
    </>
  )
}
