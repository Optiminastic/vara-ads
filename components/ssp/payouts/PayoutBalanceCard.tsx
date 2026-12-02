'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { FileDownloadIcon, WalletIcon } from '@/icons'
import { formatInr, inrToMicros } from '@/lib/money'
import { finalizeStatement } from '@/services/sspPayouts'

import { WithdrawDialog } from './WithdrawDialog'
import { MIN_PAYOUT_INR, type PublisherWalletView } from './types'

interface Props {
  wallet: PublisherWalletView
}

export function PayoutBalanceCard({ wallet }: Props): React.JSX.Element {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [finalizing, setFinalizing] = useState(false)
  const [finalizeError, setFinalizeError] = useState<string | null>(null)
  const canWithdraw = wallet.availableMicros >= inrToMicros(MIN_PAYOUT_INR)
  const canFinalize = wallet.pendingMicros > 0

  const handleFinalize = async (): Promise<void> => {
    if (finalizing) return
    setFinalizing(true)
    setFinalizeError(null)
    try {
      await finalizeStatement()
      router.refresh()
    } catch (err) {
      setFinalizeError(err instanceof Error ? err.message : 'Failed to finalize')
    } finally {
      setFinalizing(false)
    }
  }

  return (
    <>
      <Card className="gap-0 overflow-hidden border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
        <div className="flex items-center justify-between border-b border-[rgba(55,50,47,0.12)] bg-[#FFFFFF] px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <WalletIcon className="size-4" />
            <span className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">
              Publisher earnings · INR
            </span>
          </div>
          <Badge
            variant="outline"
            className="h-5 border-[rgba(55,50,47,0.16)] bg-white/60 px-2 text-[10px] tracking-widest text-[#37322F] uppercase"
          >
            Paid to bank / UPI
          </Badge>
        </div>
        <CardContent className="p-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-[36px] leading-none font-medium tracking-tight text-[#37322F] tabular-nums">
                {formatInr(wallet.availableMicros)}
              </div>
              <p className="text-muted-foreground mt-1.5 text-[11px]">
                Available for payout · {(wallet.revShareBps / 100).toFixed(0)}% revenue share ·
                minimum ₹{MIN_PAYOUT_INR.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="flex gap-2">
              {canFinalize && (
                <Button
                  onClick={() => void handleFinalize()}
                  disabled={finalizing}
                  variant="outline"
                  className="h-8 border-[rgba(55,50,47,0.2)] bg-white text-xs"
                  title="Roll pending earnings into a finalized statement so they become available for payout"
                >
                  {finalizing ? 'Finalizing…' : 'Finalize period'}
                </Button>
              )}
              <Button
                onClick={() => setOpen(true)}
                disabled={!canWithdraw}
                className="h-8 bg-[#37322F] text-xs text-white hover:bg-[#37322F]/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <FileDownloadIcon className="size-3" />
                Request payout
              </Button>
            </div>
          </div>
          {finalizeError && <p className="mt-2 text-[11px] text-[#C2410C]">{finalizeError}</p>}

          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-dashed border-[rgba(55,50,47,0.12)] pt-3 sm:grid-cols-4">
            <Stat label="Pending (clearing)" value={formatInr(wallet.pendingMicros)} />
            <Stat label="Lifetime earned" value={formatInr(wallet.lifetimeEarnedMicros)} />
            <Stat label="Lifetime paid" value={formatInr(wallet.lifetimePaidMicros)} />
            <Stat
              label="Platform fee"
              value={`${((10_000 - wallet.revShareBps) / 100).toFixed(0)}%`}
            />
          </div>
        </CardContent>
      </Card>

      <WithdrawDialog open={open} onOpenChange={setOpen} wallet={wallet} />
    </>
  )
}

interface StatProps {
  label: string
  value: string
}

function Stat({ label, value }: StatProps): React.JSX.Element {
  return (
    <div>
      <div className="text-muted-foreground text-[10px] tracking-widest uppercase">{label}</div>
      <div className="mt-1 text-xs font-medium text-[#37322F] tabular-nums">{value}</div>
    </div>
  )
}
