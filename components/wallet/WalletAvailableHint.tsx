'use client'

import Link from 'next/link'

import { useWalletAvailable } from '@/hooks/useWalletAvailable'
import { TriangleWarningIcon, WalletIcon } from '@/icons'
import { formatInr, inrToMicros } from '@/lib/money'

interface Props {
  budgetInr: string
  willActivate?: boolean
}

function TopUpWarning(): React.JSX.Element {
  return (
    <div className="mt-1.5 flex items-center justify-between gap-3 text-[11px] text-[#9A3412]">
      <span className="flex items-center gap-1.5">
        <TriangleWarningIcon className="size-3" />
        Top up your ad wallet to launch this campaign.
      </span>
      <Link href="/dashboard/billing" className="underline underline-offset-2 hover:no-underline">
        Add funds
      </Link>
    </div>
  )
}

interface AvailableRowProps {
  micros: number
}

function AvailableRow({ micros }: AvailableRowProps): React.JSX.Element {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground flex items-center gap-1.5 text-[10px] tracking-widest uppercase">
        <WalletIcon className="size-3" />
        Wallet · available
      </span>
      <span className="font-medium text-[#37322F] tabular-nums">{formatInr(micros)}</span>
    </div>
  )
}

export function WalletAvailableHint({
  budgetInr,
  willActivate = false,
}: Props): React.JSX.Element | null {
  const availableMicros = useWalletAvailable()
  if (availableMicros === null) return null

  const budgetMicros = inrToMicros(parseFloat(budgetInr || '0'))
  const insufficient = willActivate && budgetMicros > availableMicros

  return (
    <div
      className={`mt-2 rounded-md border px-3 py-2 text-[11px] ${
        insufficient
          ? 'border-[#C2410C]/25 bg-[#FFF3E8]'
          : 'border-[rgba(55,50,47,0.12)] bg-[#FFFFFF]'
      }`}
    >
      <AvailableRow micros={availableMicros} />
      {willActivate && budgetMicros > 0 && (
        <div className="mt-1 flex items-center justify-between gap-3">
          <span className="text-muted-foreground text-[10px] tracking-widest uppercase">
            Will reserve on activate
          </span>
          <span
            className={`font-medium tabular-nums ${
              insufficient ? 'text-[#9A3412]' : 'text-[#37322F]/75'
            }`}
          >
            {formatInr(budgetMicros)}
          </span>
        </div>
      )}
      {insufficient && <TopUpWarning />}
    </div>
  )
}
