"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { FileDownloadIcon, WalletIcon } from "@/icons"
import { formatInr, inrToMicros } from "@/lib/money"
import { finalizeStatement } from "@/services/sspPayouts"
import { WithdrawDialog } from "./WithdrawDialog"
import { MIN_PAYOUT_INR, type PublisherWalletView } from "./types"

interface Props {
  wallet: PublisherWalletView
  publisherId: string
  /** Only admins may close a period. Display hint only: the API enforces it. */
  isAdmin: boolean
}

export function PayoutBalanceCard({ wallet, publisherId, isAdmin }: Props): React.JSX.Element {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [finalizing, setFinalizing] = useState(false)
  const [finalizeError, setFinalizeError] = useState<string | null>(null)
  const canWithdraw = wallet.availableMicros >= inrToMicros(MIN_PAYOUT_INR)
  const canFinalize = isAdmin && wallet.pendingMicros > 0

  const handleFinalize = async (): Promise<void> => {
    if (finalizing) return
    setFinalizing(true)
    setFinalizeError(null)
    try {
      await finalizeStatement(publisherId)
      router.refresh()
    } catch (err) {
      setFinalizeError(err instanceof Error ? err.message : "Failed to finalize")
    } finally {
      setFinalizing(false)
    }
  }

  return (
    <>
      <Card className="py-0 gap-0 overflow-hidden border-[rgba(55,50,47,0.12)] shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
        <div className="flex items-center justify-between border-b border-[rgba(55,50,47,0.12)] bg-[#FFFFFF] px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <WalletIcon className="size-4" />
            <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
              Publisher earnings balance · INR
            </span>
          </div>
          <Badge
            variant="outline"
            className="h-5 px-2 text-[10px] tabular-nums bg-white/60 border-[rgba(55,50,47,0.16)] text-[#37322F]"
          >
            Paid to bank / UPI
          </Badge>
        </div>
        <CardContent className="p-5">
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-2">
                <div className="text-[36px] font-medium tracking-tight tabular-nums leading-none text-[#37322F]">
                  {formatInr(wallet.availableMicros)}
                </div>
              </div>
              <p className="mt-1.5 text-[11px] text-muted-foreground">
                Available for withdrawal · {(wallet.revShareBps / 100).toFixed(0)}% revenue share
              </p>
            </div>
            <div className="flex gap-2">
              {canFinalize && (
                <Button
                  onClick={handleFinalize}
                  disabled={finalizing}
                  variant="outline"
                  className="h-8 text-xs border-[rgba(55,50,47,0.2)] bg-white"
                  title="Roll pending earnings into a finalized statement so they become withdrawable"
                >
                  {finalizing ? "Finalizing…" : "Finalize period"}
                </Button>
              )}
              <Button
                onClick={() => setOpen(true)}
                disabled={!canWithdraw}
                title={canWithdraw ? undefined : `Minimum payout is ₹${MIN_PAYOUT_INR}`}
                className="h-8 text-xs bg-[#37322F] hover:bg-[#37322F]/90 text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FileDownloadIcon className="size-3" />
                Withdraw
              </Button>
            </div>
          </div>
          {finalizeError && (
            <p className="mt-2 text-[11px] text-[#C2410C]">{finalizeError}</p>
          )}

          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-dashed border-[rgba(55,50,47,0.12)] pt-3 sm:grid-cols-4">
            <Stat label="Pending (clearing)" value={formatInr(wallet.pendingMicros)} />
            <Stat
              label="Lifetime earned"
              value={formatInr(wallet.lifetimeEarnedMicros)}
            />
            <Stat
              label="Lifetime paid"
              value={formatInr(wallet.lifetimePaidMicros)}
            />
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

function Stat({
  label,
  value,
}: {
  label: string
  value: string
}): React.JSX.Element {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="mt-1 text-xs font-medium text-[#37322F] tabular-nums">
        {value}
      </div>
    </div>
  )
}
