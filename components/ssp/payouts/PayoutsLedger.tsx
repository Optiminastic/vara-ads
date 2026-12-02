import type { PayoutStatus } from '@prisma/client'

import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { CircleCheckIcon, CircleXmarkIcon, HourglassStartIcon, NavTransactionsIcon } from '@/icons'
import { formatInr } from '@/lib/money'

import { PAYOUT_STATUS_LABELS, PAYOUT_STATUS_TINT, type PayoutRow } from './types'

interface Props {
  payouts: PayoutRow[]
}

function dateLabel(d: Date): string {
  return new Date(d).toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function PayoutsLedger({ payouts }: Props): React.JSX.Element {
  return (
    <Card className="gap-0 overflow-hidden border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <div className="flex items-center gap-1.5 border-b border-[rgba(55,50,47,0.12)] bg-[#FFFFFF] px-4 py-2.5">
        <NavTransactionsIcon className="text-muted-foreground size-3" />
        <h3 className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">
          Payout history
        </h3>
      </div>
      <div className="divide-y divide-[rgba(55,50,47,0.06)]">
        {payouts.length === 0 ? (
          <div className="text-muted-foreground px-4 py-8 text-center text-[11px]">
            No payouts yet. Request a payout once your available balance reaches ₹500.
          </div>
        ) : (
          payouts.map(p => (
            <div
              key={p.id}
              className="flex items-center justify-between gap-3 px-4 py-2.5 transition-colors hover:bg-[#F7F5F3]/60"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <Badge
                  variant="outline"
                  className={`h-5 shrink-0 px-2 text-[9px] tracking-widest uppercase ${PAYOUT_STATUS_TINT[p.status]}`}
                >
                  {PAYOUT_STATUS_LABELS[p.status]}
                </Badge>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[12px] font-medium text-[#37322F]">
                    Payout to bank / UPI
                  </div>
                  <div className="text-muted-foreground mt-0.5 flex items-center gap-1.5 truncate text-[10px]">
                    <span>{dateLabel(p.initiatedAt)}</span>
                    {p.reference && (
                      <>
                        <span>·</span>
                        <span className="font-mono">Ref {p.reference}</span>
                      </>
                    )}
                    {p.status === 'FAILED' && p.failureReason && (
                      <>
                        <span>·</span>
                        <span className="text-[#B91C1C]">{p.failureReason}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <StatusIcon status={p.status} />
                <div className="text-[13px] font-medium text-[#37322F] tabular-nums">
                  − {formatInr(p.amountMicros)}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  )
}

function StatusIcon({ status }: { status: PayoutStatus }): React.JSX.Element {
  if (status === 'CONFIRMED') return <CircleCheckIcon className="size-3 text-[#15803D]" />
  if (status === 'FAILED') return <CircleXmarkIcon className="size-3 text-[#B91C1C]" />
  return <HourglassStartIcon className="size-3 text-[#C2410C]" />
}
