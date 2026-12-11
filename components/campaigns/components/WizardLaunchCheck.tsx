'use client'

import Link from 'next/link'

import { TriangleWarningIcon, WalletIcon } from '@/icons'
import type { LaunchFunds } from '@/lib/launchFunds'
import { formatInr } from '@/lib/money'

interface RowProps {
  label: string
  micros: number
  icon?: React.ReactNode
}

function FundsRow({ label, micros, icon }: RowProps): React.JSX.Element {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground flex items-center gap-1.5 text-[10px] tracking-widest uppercase">
        {icon}
        {label}
      </span>
      <span className="font-medium text-[#37322F] tabular-nums">{formatInr(micros)}</span>
    </div>
  )
}

function ShortWarning(): React.JSX.Element {
  return (
    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[#9A3412]">
      <span className="flex items-center gap-1.5">
        <TriangleWarningIcon className="size-3" />
        Not enough funds to launch. Add funds, or save as a draft and launch later.
      </span>
      <Link
        href="/dashboard/billing"
        target="_blank"
        rel="noopener"
        className="font-medium underline underline-offset-2 hover:no-underline"
      >
        Add funds
      </Link>
    </div>
  )
}

interface WizardLaunchCheckProps {
  funds: LaunchFunds
}

/** Review-page check that the wallet can cover the budget before anyone clicks Launch. */
export function WizardLaunchCheck({ funds }: WizardLaunchCheckProps): React.JSX.Element | null {
  if (funds.availableMicros === null) return null
  const tone = funds.short
    ? 'border-[#C2410C]/25 bg-[#FFF3E8]'
    : 'border-[rgba(55,50,47,0.12)] bg-white'
  return (
    <div className={`space-y-1 rounded-md border px-3 py-2 text-[11px] ${tone}`}>
      <FundsRow
        label="Wallet available"
        micros={funds.availableMicros}
        icon={<WalletIcon className="size-3" />}
      />
      <FundsRow label="Launching reserves" micros={funds.neededMicros} />
      {funds.short && <ShortWarning />}
    </div>
  )
}
