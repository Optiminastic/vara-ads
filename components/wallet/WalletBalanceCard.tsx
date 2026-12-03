"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { WalletIcon, FileDownloadIcon } from "@/icons"
import { useWalletLive } from "@/hooks/useWalletLive"
import { formatInr } from "@/lib/money"
import type { WalletSummary } from "./types"
import { AddFundsDialog } from "./AddFundsDialog"

interface Props {
  wallet: WalletSummary
}

export function WalletBalanceCard({ wallet: initialWallet }: Props): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const { wallet } = useWalletLive(initialWallet)
  const availableMicros = wallet.balanceMicros - wallet.reservedMicros

  return (
    <>
      <Card className="py-0 gap-0 overflow-hidden border-[rgba(55,50,47,0.12)] shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
        <div className="flex items-center justify-between border-b border-[rgba(55,50,47,0.12)] bg-[#FFFFFF] px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <WalletIcon className="size-4" />
            <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
              Ad wallet · INR
            </span>
          </div>
        </div>
        <CardContent className="p-5">
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-2">
                <WalletIcon className="size-7" />
                <div className="text-[36px] font-medium tracking-tight tabular-nums leading-none text-[#37322F]">
                  {formatInr(availableMicros)}
                </div>
              </div>
              <p className="mt-1.5 text-[11px] text-muted-foreground">
                Available for ad spend
                {wallet.reservedMicros > 0 && (
                  <>
                    {" · "}
                    <span className="text-[#37322F]/75">
                      {formatInr(wallet.reservedMicros)} reserved
                    </span>
                  </>
                )}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled
                className="h-8 text-xs border-[rgba(55,50,47,0.2)] bg-white"
              >
                <FileDownloadIcon className="size-3" />
                Withdraw
              </Button>
              <Button
                onClick={() => setOpen(true)}
                className="h-8 text-xs bg-[#37322F] hover:bg-[#37322F]/90 text-white"
              >
                Add funds
              </Button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-dashed border-[rgba(55,50,47,0.12)] pt-3 sm:grid-cols-4">
            <Stat label="Balance" value={formatInr(wallet.balanceMicros)} />
            <Stat label="Reserved" value={formatInr(wallet.reservedMicros)} />
            <Stat label="Total deposited" value={formatInr(wallet.totalDepositedMicros)} />
            <Stat label="Total spent" value={formatInr(wallet.totalSpentMicros)} />
          </div>
        </CardContent>
      </Card>

      <AddFundsDialog open={open} onOpenChange={setOpen} />
    </>
  )
}

function Stat({ label, value }: { label: string; value: string }): React.JSX.Element {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="mt-1 text-xs font-medium text-[#37322F] tabular-nums">{value}</div>
    </div>
  )
}
