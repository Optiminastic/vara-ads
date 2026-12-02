import Link from 'next/link'

import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { CircleOpenArrowRight, FileCheckIcon } from '@/icons'
import { formatInr } from '@/lib/money'

import { STATEMENT_STATUS_LABELS, STATEMENT_STATUS_TINT, type StatementRow } from './types'

interface Props {
  statements: StatementRow[]
}

function rangeLabel(start: Date, end: Date): string {
  const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }
  const sameYear = new Date(start).getUTCFullYear() === new Date(end).getUTCFullYear()
  const startStr = new Date(start).toLocaleDateString('en-IN', opts)
  const endStr = new Date(end).toLocaleDateString('en-IN', {
    ...opts,
    year: sameYear ? undefined : 'numeric',
  })
  return `${startStr} – ${endStr}`
}

export function StatementsTable({ statements }: Props): React.JSX.Element {
  return (
    <Card className="gap-0 overflow-hidden border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <div className="flex items-center gap-1.5 border-b border-[rgba(55,50,47,0.12)] bg-[#FFFFFF] px-4 py-2.5">
        <FileCheckIcon className="text-muted-foreground size-3" />
        <h3 className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">
          Statements
        </h3>
      </div>
      {statements.length === 0 ? (
        <div className="text-muted-foreground px-4 py-8 text-center text-[11px]">
          No statements yet. Statements are generated monthly from cleared earnings.
        </div>
      ) : (
        <ul className="divide-y divide-[rgba(55,50,47,0.06)]">
          {statements.map(s => (
            <li key={s.id} className="group transition-colors hover:bg-[#F7F5F3]/60">
              <Link
                href={`/ssp/dashboard/payouts/${s.id}`}
                className="grid grid-cols-[minmax(0,1fr)_auto_auto_auto_auto] items-center gap-4 px-4 py-2.5"
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[#37322F]">
                    {rangeLabel(s.periodStart, s.periodEnd)}
                  </div>
                  <div className="text-muted-foreground mt-0.5 flex items-center gap-2 text-[10px]">
                    <span className="tabular-nums">{s.impressions.toLocaleString()} impr.</span>
                    <span>·</span>
                    <span className="tabular-nums">{s.clicks.toLocaleString()} clicks</span>
                  </div>
                </div>
                <Cell label="Gross" value={formatInr(s.grossMicros)} />
                <Cell label="Fee" value={`− ${formatInr(s.feeMicros)}`} muted />
                <Cell label="Net" value={`+ ${formatInr(s.netMicros)}`} positive />
                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className={`h-4 px-1.5 text-[9px] tracking-widest uppercase ${STATEMENT_STATUS_TINT[s.status]}`}
                  >
                    {STATEMENT_STATUS_LABELS[s.status]}
                  </Badge>
                  <CircleOpenArrowRight className="text-muted-foreground size-3 opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

function Cell({
  label,
  value,
  muted,
  positive,
}: {
  label: string
  value: string
  muted?: boolean
  positive?: boolean
}): React.JSX.Element {
  const color = positive ? 'text-[#15803D]' : muted ? 'text-muted-foreground' : 'text-[#37322F]'
  return (
    <div className="hidden flex-col items-end leading-none md:flex">
      <span className="text-muted-foreground/80 text-[9px] tracking-widest uppercase">{label}</span>
      <span className={`mt-1 text-[11px] font-medium tabular-nums ${color}`}>{value}</span>
    </div>
  )
}
