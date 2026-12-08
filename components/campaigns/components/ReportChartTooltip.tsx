'use client'

const TOOLTIP_BASE =
  'rounded-md border border-[rgba(55,50,47,0.12)] bg-white px-2.5 py-1.5 shadow-[0_4px_12px_-4px_rgba(55,50,47,0.18)]'

export function dayLabel(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

interface TipPayload {
  name?: string | number
  value?: number
  color?: string
  dataKey?: string | number
}

interface ReportChartTooltipProps {
  /** Formats each series value (money or count). */
  format: (value: number) => string
  active?: boolean
  payload?: TipPayload[]
  label?: string
}

/** Recharts tooltip for the campaign report charts. */
export function ReportChartTooltip({
  format,
  active,
  payload,
  label,
}: ReportChartTooltipProps): React.JSX.Element | null {
  if (!active || !payload?.length) return null
  return (
    <div className={TOOLTIP_BASE}>
      <div className="text-muted-foreground mb-0.5 text-[10px] tracking-widest uppercase">
        {label ? dayLabel(label) : ''}
      </div>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 text-[11px] text-[#37322F] tabular-nums">
          <span className="size-1.5 rounded-full" style={{ background: p.color }} />
          <span className="text-muted-foreground">{p.name}</span>
          <span className="ml-auto font-medium">{format(Number(p.value ?? 0))}</span>
        </div>
      ))}
    </div>
  )
}
