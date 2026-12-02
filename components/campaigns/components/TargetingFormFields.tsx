"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface SectionProps {
  icon: React.ElementType
  tint: string
  title: string
  hint?: string | undefined
  description?: string
  children: React.ReactNode
}

export function Section({
  icon: Icon,
  tint,
  title,
  hint,
  description,
  children,
}: SectionProps): React.JSX.Element {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline gap-2 flex-wrap">
        <span className={`flex size-5 items-center justify-center rounded-md ${tint}`}>
          <Icon className="size-3" />
        </span>
        <h3 className="text-[10px] font-semibold uppercase tracking-widest text-[#37322F]">
          {title}
        </h3>
        {hint && <span className="text-[10px] text-muted-foreground/70">· {hint}</span>}
        {description && (
          <span className="text-[10px] text-muted-foreground/65 ml-auto">{description}</span>
        )}
      </div>
      {children}
    </div>
  )
}

interface PillProps {
  label: string
  active: boolean
  onClick: () => void
  icon?: React.ReactNode
}

export function Pill({ label, active, onClick, icon }: PillProps): React.JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-7 inline-flex items-center gap-1.5 rounded-full border px-3 text-[11px] font-medium transition-colors ${
        active
          ? "bg-[#37322F] text-[#FAFAF8] border-[#37322F]"
          : "bg-white border-[rgba(55,50,47,0.16)] text-[#37322F] hover:bg-[#F0ECE6] hover:border-[rgba(55,50,47,0.3)]"
      }`}
    >
      {icon}
      {label}
    </button>
  )
}

interface FieldInputProps {
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
  placeholder?: string
  prefix?: string
  suffix?: string
}

export function FieldInput(p: FieldInputProps): React.JSX.Element {
  return (
    <div className="space-y-1">
      {p.label && (
        <Label className="text-[10px] uppercase tracking-widest text-muted-foreground">
          {p.label}
        </Label>
      )}
      <div className="relative">
        {p.prefix && (
          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] text-muted-foreground select-none">
            {p.prefix}
          </span>
        )}
        <Input
          type={p.type ?? "text"}
          value={p.value}
          onChange={(e) => p.onChange(e.target.value)}
          placeholder={p.placeholder}
          className={`h-8 text-xs ${p.prefix ? "pl-6" : ""} ${p.suffix ? "pr-12" : ""}`}
        />
        {p.suffix && (
          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground uppercase tracking-wider select-none">
            {p.suffix}
          </span>
        )}
      </div>
    </div>
  )
}
