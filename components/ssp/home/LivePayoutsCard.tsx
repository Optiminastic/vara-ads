import Link from 'next/link'

import type { Payout } from '@prisma/client'
import { ArrowUpRight, CheckCircle2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { formatInr } from '@/lib/money'

interface LivePayoutsCardProps {
  payouts: Payout[]
}

interface PayoutRowProps {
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

function PayoutRow({ payout }: PayoutRowProps): React.JSX.Element {
  const isConfirmed = payout.status === 'CONFIRMED'
  return (
    <li className="flex items-center justify-between gap-3 px-3 py-2.5 transition-colors hover:bg-[#FAF8F5]">
      <div className="flex min-w-0 flex-col">
        <span className="truncate font-mono text-xs text-[#37322F]">
          {payout.reference ? `Ref ${payout.reference}` : 'Bank / UPI'}
        </span>
        <span className="text-muted-foreground mt-0.5 flex items-center gap-1 text-[10px]">
          {isConfirmed ? (
            <CheckCircle2 className="size-2.5 text-[#15803D]" />
          ) : (
            <span className="size-1.5 animate-pulse rounded-full bg-[#C2410C]" />
          )}
          {payout.status.toLowerCase()} · {timeAgo(payout.initiatedAt)}
        </span>
      </div>
      <span className="shrink-0 font-mono text-xs font-medium text-[#37322F] tabular-nums">
        + {formatInr(Number(payout.amountMicros))}
      </span>
    </li>
  )
}

function NoPayouts(): React.JSX.Element {
  return (
    <div className="text-muted-foreground px-4 py-8 text-center text-[11px]">
      No payouts yet.{' '}
      <Link href="/dashboard/payouts" className="text-[#37322F] underline hover:no-underline">
        Request a payout
      </Link>
      .
    </div>
  )
}

/** "Live payouts": the four most recent payouts, with a link to the ledger. */
export function LivePayoutsCard({ payouts }: LivePayoutsCardProps): React.JSX.Element {
  return (
    <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <div className="flex items-center justify-between border-b border-[rgba(55,50,47,0.12)] px-3 py-2">
        <div className="flex items-center gap-1.5">
          <span className="size-1.5 animate-pulse rounded-full bg-[#15803D]" />
          <h2 className="text-xs font-semibold text-[#37322F]">Live payouts</h2>
        </div>
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="h-6 gap-1 text-[10px] hover:bg-[#F0ECE6]"
        >
          <Link href="/dashboard/payouts">
            Ledger <ArrowUpRight className="size-2.5" />
          </Link>
        </Button>
      </div>
      <CardContent className="p-0">
        {payouts.length === 0 ? (
          <NoPayouts />
        ) : (
          <ul className="divide-y divide-[rgba(55,50,47,0.08)]">
            {payouts.map(p => (
              <PayoutRow key={p.id} payout={p} />
            ))}
          </ul>
        )}
        <div className="border-t border-[rgba(55,50,47,0.12)] bg-[#FAF8F5] px-3 py-2">
          <span className="text-muted-foreground text-[10px]">INR · paid to bank / UPI</span>
        </div>
      </CardContent>
    </Card>
  )
}
