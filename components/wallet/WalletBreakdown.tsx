import { formatInr } from '@/lib/money'

import type { WalletSummary } from './types'

interface TermProps {
  label: string
  value: string
  hint: string
  sign?: '−' | '='
  strong?: boolean
}

function Term({ label, value, hint, sign, strong }: TermProps): React.JSX.Element {
  return (
    <div className="flex min-w-0 items-start gap-2">
      {sign && (
        <span aria-hidden className="text-muted-foreground mt-3 text-sm">
          {sign}
        </span>
      )}
      <div className="min-w-0">
        <div className="text-muted-foreground text-[10px] tracking-widest uppercase">{label}</div>
        <div
          className={`mt-1 text-[#37322F] tabular-nums ${strong ? 'text-sm font-semibold' : 'text-xs font-medium'}`}
        >
          {value}
        </div>
        <p className="text-muted-foreground mt-0.5 text-[10px] leading-snug">{hint}</p>
      </div>
    </div>
  )
}

interface Props {
  wallet: WalletSummary
}

function Totals({ wallet }: Props): React.JSX.Element {
  return (
    <div className="text-muted-foreground flex flex-wrap gap-x-6 gap-y-1 text-[11px]">
      <span>
        Total added:{' '}
        <span className="text-[#37322F] tabular-nums">
          {formatInr(wallet.totalDepositedMicros)}
        </span>
      </span>
      <span>
        Total spent:{' '}
        <span className="text-[#37322F] tabular-nums">{formatInr(wallet.totalSpentMicros)}</span>
      </span>
    </div>
  )
}

/**
 * How the wallet's numbers relate (audit #44): Balance − Reserved = Available,
 * each with a one-line explanation, then the lifetime totals.
 */
export function WalletBreakdown({ wallet }: Props): React.JSX.Element {
  const available = wallet.balanceMicros - wallet.reservedMicros
  return (
    <div className="mt-5 space-y-3 border-t border-dashed border-[rgba(55,50,47,0.12)] pt-3">
      <div
        role="group"
        aria-label="Balance minus reserved equals available"
        className="grid gap-3 sm:grid-cols-3"
      >
        <Term
          label="Balance"
          value={formatInr(wallet.balanceMicros)}
          hint="All the money in your wallet: what you added, minus what your ads have spent."
        />
        <Term
          sign="−"
          label="Reserved"
          value={formatInr(wallet.reservedMicros)}
          hint="Set aside for the unspent budget of your active campaigns. Released when a campaign is paused or ends."
        />
        <Term
          sign="="
          strong
          label="Available"
          value={formatInr(available)}
          hint="Free to use: launch new campaigns or raise budgets."
        />
      </div>
      <Totals wallet={wallet} />
    </div>
  )
}
