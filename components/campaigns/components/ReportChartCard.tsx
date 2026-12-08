import { Card, CardContent } from '@/components/ui/card'

interface ReportChartCardProps {
  title: string
  hint?: string
  children: React.ReactNode
  className?: string
}

/** Titled card that frames one campaign report chart. */
export function ReportChartCard({
  title,
  hint,
  children,
  className,
}: ReportChartCardProps): React.JSX.Element {
  return (
    <Card
      className={`gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)] ${className ?? ''}`}
    >
      <div className="flex items-center justify-between border-b border-[rgba(55,50,47,0.12)] px-3.5 py-2">
        <h3 className="text-muted-foreground text-[11px] font-medium tracking-widest uppercase">
          {title}
        </h3>
        {hint && <span className="text-muted-foreground text-[10px] tabular-nums">{hint}</span>}
      </div>
      <CardContent className="px-2 py-3">{children}</CardContent>
    </Card>
  )
}
