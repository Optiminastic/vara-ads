'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useWalletLive } from '@/hooks/useWalletLive'
import { FileDownloadIcon, WalletIcon } from '@/icons'
import { formatInr } from '@/lib/money'

import { AddFundsDialog } from './AddFundsDialog'
import { WalletBreakdown } from './WalletBreakdown'
import type { WalletSummary } from './types'

interface Props {
  wallet: WalletSummary
}

function CardHeader(): React.JSX.Element {
  return (
    <div className="flex items-center justify-between border-b border-[rgba(55,50,47,0.12)] bg-[#FFFFFF] px-4 py-2.5">
      <div className="flex items-center gap-1.5">
        <WalletIcon className="size-4" />
        <span className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">
          Ad wallet · INR
        </span>
      </div>
    </div>
  )
}

interface HeadlineProps {
  wallet: WalletSummary
}

/** The big "Available" figure; the breakdown below explains where it comes from. */
function Headline({ wallet }: HeadlineProps): React.JSX.Element {
  return (
    <div>
      <div className="flex items-center gap-2">
        <WalletIcon className="size-7" />
        <div className="text-[36px] leading-none font-medium tracking-tight text-[#37322F] tabular-nums">
          {formatInr(wallet.balanceMicros - wallet.reservedMicros)}
        </div>
      </div>
      <p className="text-muted-foreground mt-1.5 text-[11px]">Available for ad spend</p>
    </div>
  )
}

interface ActionsProps {
  onAddFunds: () => void
}

function Actions({ onAddFunds }: ActionsProps): React.JSX.Element {
  return (
    <div className="flex gap-2">
      <Button
        variant="outline"
        disabled
        className="h-8 border-[rgba(55,50,47,0.2)] bg-white text-xs"
      >
        <FileDownloadIcon className="size-3" />
        Withdraw
      </Button>
      <Button
        onClick={onAddFunds}
        className="h-8 bg-[#37322F] text-xs text-white hover:bg-[#37322F]/90"
      >
        Add funds
      </Button>
    </div>
  )
}

export function WalletBalanceCard({ wallet: initialWallet }: Props): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const { wallet } = useWalletLive(initialWallet)

  return (
    <>
      <Card className="gap-0 overflow-hidden border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
        <CardHeader />
        <CardContent className="p-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <Headline wallet={wallet} />
            <Actions onAddFunds={() => setOpen(true)} />
          </div>
          <WalletBreakdown wallet={wallet} />
        </CardContent>
      </Card>
      <AddFundsDialog open={open} onOpenChange={setOpen} />
    </>
  )
}
