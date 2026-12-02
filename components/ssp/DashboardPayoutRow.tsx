import type { Payout } from '@prisma/client'

import { PAYOUT_STATUS_LABELS } from '@/components/ssp/payouts/types'
import { CircleCheckIcon } from '@/icons'
import { formatInr } from '@/lib/money'

interface DashboardPayoutRowProps {
  payout: Payout
}

function timeAgo(d: Date): string {
  const seconds = Math.max(1, Math.floor((Date.now() - new Date(d).getTime()) / 1000))
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export function DashboardPayoutRow({ payout }: DashboardPayoutRowProps): React.JSX.Element {
  const isConfirmed = payout.status === 'CONFIRMED'
  return (
    <li className="flex items-center justify-between gap-3 px-3 py-2.5 transition-colors hover:bg-[#FAF8F5]">
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-xs text-[#37322F]">
          {payout.reference ? (
            <span className="font-mono">Ref {payout.reference}</span>
          ) : (
            'Bank / UPI payout'
          )}
        </span>
        <span className="text-muted-foreground mt-0.5 flex items-center gap-1 text-[10px]">
          {isConfirmed ? (
            <CircleCheckIcon className="size-2.5 text-[#15803D]" />
          ) : (
            <span className="size-1.5 animate-pulse rounded-full bg-[#C2410C]" />
          )}
          {PAYOUT_STATUS_LABELS[payout.status]} · {timeAgo(payout.initiatedAt)}
        </span>
      </div>
      <span className="shrink-0 font-mono text-xs font-medium text-[#37322F] tabular-nums">
        {formatInr(Number(payout.amountMicros))}
      </span>
    </li>
  )
}
