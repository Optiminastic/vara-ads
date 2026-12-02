import type { PayoutStatus } from "@prisma/client"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  NavTransactionsIcon,
  CircleCheckIcon,
  HourglassStartIcon,
  CircleXmarkIcon,
} from "@/icons"
import { formatInr } from "@/lib/money"
import { PAYOUT_STATUS_LABELS, PAYOUT_STATUS_TINT, type PayoutRow } from "./types"

interface Props {
  payouts: PayoutRow[]
}

function dateLabel(d: Date): string {
  return new Date(d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function PayoutsLedger({ payouts }: Props): React.JSX.Element {
  return (
    <Card className="py-0 gap-0 overflow-hidden border-[rgba(55,50,47,0.12)] shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <div className="flex items-center gap-1.5 border-b border-[rgba(55,50,47,0.12)] px-4 py-2.5 bg-[#FFFFFF]">
        <NavTransactionsIcon className="size-3 text-muted-foreground" />
        <h3 className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
          Payout history
        </h3>
      </div>
      <div className="divide-y divide-[rgba(55,50,47,0.06)]">
        {payouts.length === 0 ? (
          <div className="px-4 py-8 text-center text-[11px] text-muted-foreground">
            No payouts yet. Withdraw your available balance to get started.
          </div>
        ) : (
          payouts.map(p => (
            <div
              key={p.id}
              className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-[#F7F5F3]/60 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <Badge
                  variant="outline"
                  className={`h-5 px-2 text-[9px] uppercase tracking-widest shrink-0 ${PAYOUT_STATUS_TINT[p.status]}`}
                >
                  {PAYOUT_STATUS_LABELS[p.status]}
                </Badge>
                <div className="min-w-0 flex-1">
                  <div className="text-[12px] font-medium text-[#37322F] truncate">
                    Withdraw to bank / UPI
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-muted-foreground truncate">
                    <span>{dateLabel(p.initiatedAt)}</span>
                    {p.reference && (
                      <>
                        <span>·</span>
                        <span className="font-mono">Ref {p.reference}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <StatusIcon status={p.status} />
                <div className="text-[13px] font-medium tabular-nums text-[#37322F]">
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
  if (status === "CONFIRMED") return <CircleCheckIcon className="size-3 text-[#15803D]" />
  if (status === "FAILED") return <CircleXmarkIcon className="size-3 text-[#B91C1C]" />
  return <HourglassStartIcon className="size-3 text-[#C2410C]" />
}
