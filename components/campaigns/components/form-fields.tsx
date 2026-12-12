'use client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

import { FieldMessage } from './FieldMessage'

interface SectionProps {
  title: string
  desc?: string
  children: React.ReactNode
}

export function FormSection({ title, desc, children }: SectionProps): React.JSX.Element {
  return (
    <div className="space-y-3 border-b border-[rgba(55,50,47,0.08)] pb-4 last:border-b-0 last:pb-0">
      <div>
        <h3 className="text-[11px] font-semibold tracking-widest text-[#37322F] uppercase">
          {title}
        </h3>
        {desc && <p className="text-muted-foreground mt-0.5 text-[10px]">{desc}</p>}
      </div>
      <div className="grid grid-cols-2 gap-3">{children}</div>
    </div>
  )
}

interface TextProps {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  type?: string
  min?: number
  step?: string
  required?: boolean
  prefix?: string
  suffix?: string
  disabled?: boolean
  span?: 1 | 2
  hint?: string
  mono?: boolean
  /** Shown in red under the field, which is outlined (audit #30). */
  error?: string | undefined
}

export function TextField(p: TextProps): React.JSX.Element {
  const colSpan = p.span === 2 ? 'col-span-2' : ''
  return (
    <div className={`space-y-1 ${colSpan}`}>
      <Label className="text-[10px] tracking-widest uppercase">{p.label}</Label>
      <div className="relative">
        {p.prefix && (
          <span className="text-muted-foreground absolute top-1/2 left-2.5 -translate-y-1/2 text-[11px] select-none">
            {p.prefix}
          </span>
        )}
        <Input
          type={p.type ?? 'text'}
          value={p.value}
          onChange={e => p.onChange(e.target.value)}
          placeholder={p.placeholder}
          required={p.required}
          disabled={p.disabled}
          min={p.min}
          step={p.step}
          aria-invalid={Boolean(p.error)}
          className={`h-8 text-xs ${p.prefix ? 'pl-6' : ''} ${p.suffix ? 'pr-9' : ''} ${p.mono ? 'font-mono' : ''} ${p.error ? 'border-red-500 focus-visible:ring-red-200' : ''}`}
        />
        {p.suffix && (
          <span className="text-muted-foreground absolute top-1/2 right-2.5 -translate-y-1/2 text-[10px] tracking-wider uppercase select-none">
            {p.suffix}
          </span>
        )}
      </div>
      <FieldMessage error={p.error} hint={p.hint} />
    </div>
  )
}

interface SelectProps<T extends string> {
  label: string
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string; desc?: string }[]
  span?: 1 | 2
  hint?: string
}

export function SelectField<T extends string>(p: SelectProps<T>): React.JSX.Element {
  const colSpan = p.span === 2 ? 'col-span-2' : ''
  const current = p.options.find(o => o.value === p.value)
  return (
    <div className={`min-w-0 space-y-1 ${colSpan}`}>
      <Label className="text-[10px] tracking-widest uppercase">{p.label}</Label>
      <Select value={p.value} onValueChange={v => p.onChange(v as T)}>
        <SelectTrigger className="h-8 w-full min-w-0 text-xs">
          <SelectValue>{current?.label}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {p.options.map(o => (
            <SelectItem key={o.value} value={o.value} className="text-xs">
              <div className="flex w-full items-center gap-3">
                <span className="font-medium">{o.label}</span>
                {o.desc && (
                  <span className="text-muted-foreground ml-auto text-[10px]">{o.desc}</span>
                )}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {p.hint && <p className="text-muted-foreground text-[10px]">{p.hint}</p>}
    </div>
  )
}

interface SegmentedFieldProps<T extends string> {
  label: string
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string; desc?: string }[]
  span?: 1 | 2
  hint?: string
  columns?: 2 | 3 | 4
}

const GRID_COLS: Record<2 | 3 | 4, string> = {
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-2 sm:grid-cols-4',
}

function defaultColumns(count: number): 2 | 3 | 4 {
  if (count === 4) return 4
  return count === 2 ? 2 : 3
}

interface SegmentOptionProps {
  label: string
  desc?: string | undefined
  active: boolean
  onSelect: () => void
}

function SegmentOption({ label, desc, active, onSelect }: SegmentOptionProps): React.JSX.Element {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onSelect}
      className={`group relative rounded-md border px-2.5 py-2 text-left transition-all ${
        active
          ? 'border-[#37322F] bg-[#FFFFFF] shadow-[0_0_0_3px_rgba(55,50,47,0.06),0_1px_0_rgba(255,255,255,0.6)]'
          : 'border-[rgba(55,50,47,0.12)] bg-white hover:border-[rgba(55,50,47,0.28)] hover:bg-[#FAF8F5]'
      }`}
    >
      <span
        className={`absolute top-2 right-2 inline-flex size-3 items-center justify-center rounded-full border transition-colors ${
          active ? 'border-[#37322F] bg-[#37322F]' : 'border-[rgba(55,50,47,0.28)] bg-white'
        }`}
        aria-hidden
      >
        {active && <span className="size-1 rounded-full bg-white" />}
      </span>
      <div className="pr-5">
        <div
          className={`text-[11px] leading-tight font-medium ${active ? 'text-[#37322F]' : 'text-[#37322F]/85'}`}
        >
          {label}
        </div>
        {desc && (
          <div className="text-muted-foreground mt-0.5 text-[10px] leading-snug">{desc}</div>
        )}
      </div>
    </button>
  )
}

export function SegmentedField<T extends string>(p: SegmentedFieldProps<T>): React.JSX.Element {
  const colSpan = p.span === 2 ? 'col-span-2' : ''
  const cols = GRID_COLS[p.columns ?? defaultColumns(p.options.length)]

  return (
    <div className={`space-y-1.5 ${colSpan}`}>
      <Label className="text-[10px] tracking-widest uppercase">{p.label}</Label>
      <div role="radiogroup" aria-label={p.label} className={`grid gap-2 ${cols}`}>
        {p.options.map(o => (
          <SegmentOption
            key={o.value}
            label={o.label}
            desc={o.desc}
            active={o.value === p.value}
            onSelect={() => p.onChange(o.value)}
          />
        ))}
      </div>
      {p.hint && <p className="text-muted-foreground text-[10px]">{p.hint}</p>}
    </div>
  )
}

interface TextareaProps {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  rows?: number
  hint?: string
}

export function TextareaField(p: TextareaProps): React.JSX.Element {
  return (
    <div className="col-span-2 space-y-1">
      <Label className="text-[10px] tracking-widest uppercase">{p.label}</Label>
      <Textarea
        value={p.value}
        onChange={e => p.onChange(e.target.value)}
        placeholder={p.placeholder}
        rows={p.rows ?? 2}
        className="resize-none text-xs"
      />
      {p.hint && <p className="text-muted-foreground text-[10px]">{p.hint}</p>}
    </div>
  )
}
