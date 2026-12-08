import Link from 'next/link'

import { WalletIcon } from '@/icons'

interface WalletEmptyNoticeProps {
  balanceMicros: number
}

/** Shown on the overview while the prepaid wallet is empty: nothing can serve until it is funded. */
export function WalletEmptyNotice({
  balanceMicros,
}: WalletEmptyNoticeProps): React.JSX.Element | null {
  if (balanceMicros > 0) return null
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[rgba(194,65,12,0.25)] bg-[#FFF7F0] px-4 py-3">
      <div className="flex min-w-0 items-start gap-2.5">
        <WalletIcon className="mt-0.5 size-4 shrink-0 text-[#C2410C]" />
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#37322F]">Your ad wallet is at ₹0</p>
          <p className="text-muted-foreground text-[11px]">
            Campaigns can&apos;t serve until you add funds.
          </p>
        </div>
      </div>
      <Link
        href="/dashboard/billing"
        className="inline-flex h-8 items-center rounded-full bg-[#37322F] px-4 text-xs font-medium text-[#FAFAF8] transition-colors hover:bg-[#2A2520] active:translate-y-px max-md:h-11 max-md:w-full max-md:justify-center"
      >
        Add funds
      </Link>
    </div>
  )
}
