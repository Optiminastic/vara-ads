import { Card, CardContent } from '@/components/ui/card'

interface RowProps {
  label: string
  value: string
  muted?: boolean
}

export function WizardSummaryRow({ label, value, muted }: RowProps): React.JSX.Element {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground shrink-0 text-[10px] tracking-widest uppercase">
        {label}
      </span>
      <span
        className={`truncate text-right text-[11px] tabular-nums ${muted ? 'text-muted-foreground/70 italic' : 'font-medium text-[#37322F]'}`}
      >
        {value}
      </span>
    </div>
  )
}

interface SectionProps {
  icon: React.ElementType
  title: string
  active: boolean
  done: boolean
  tint: string
  children: React.ReactNode
}

function sectionStateClass(active: boolean, done: boolean): string {
  if (active) return 'ring-1 ring-[#37322F]/20'
  // Not-done sections get a faint tint instead of fading their text (audit #46).
  return !done ? 'bg-[rgba(55,50,47,0.025)]' : ''
}

interface SectionBadgeProps {
  active: boolean
  done: boolean
}

function SectionBadge({ active, done }: SectionBadgeProps): React.JSX.Element | null {
  if (active) {
    return (
      <span className="text-[8px] font-semibold tracking-widest text-[#37322F] uppercase">Now</span>
    )
  }
  if (done) return <span className="text-[10px] leading-none text-emerald-700">✓</span>
  return null
}

export function WizardSummarySection({
  icon: Icon,
  title,
  active,
  done,
  tint,
  children,
}: SectionProps): React.JSX.Element {
  return (
    <Card
      className={`gap-0 overflow-hidden border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)] transition-all ${sectionStateClass(
        active,
        done,
      )}`}
    >
      <div className="flex items-center justify-between border-b border-[rgba(55,50,47,0.1)] bg-[#FFFFFF] px-2.5 py-1.5">
        <div className="flex items-center gap-1.5">
          <span className={`flex size-4 items-center justify-center rounded-md ${tint}`}>
            <Icon className="size-2.5" />
          </span>
          <h3 className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">
            {title}
          </h3>
        </div>
        <SectionBadge active={active} done={done} />
      </div>
      <CardContent className="space-y-1 px-3 py-2">{children}</CardContent>
    </Card>
  )
}
