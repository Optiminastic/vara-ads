"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { WalletIcon, TriangleWarningIcon } from "@/icons"
import { formatInr, inrToMicros } from "@/lib/money"

interface WalletPayload {
  balanceMicros: number
  reservedMicros: number
}

interface Props {
  budgetInr: string
  willActivate?: boolean
}

export function WalletAvailableHint({
  budgetInr,
  willActivate = false,
}: Props): React.JSX.Element | null {
  const [wallet, setWallet] = useState<WalletPayload | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const res = await fetch("/api/wallet", { cache: "no-store" })
        if (!res.ok) return
        const data = (await res.json()) as { wallet: WalletPayload }
        if (!cancelled) setWallet(data.wallet)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  if (loading || !wallet) return null

  const availableMicros = wallet.balanceMicros - wallet.reservedMicros
  const budgetMicros = inrToMicros(parseFloat(budgetInr || "0"))
  const insufficient = willActivate && budgetMicros > availableMicros

  return (
    <div
      className={`mt-2 rounded-md border px-3 py-2 text-[11px] ${
        insufficient
          ? "border-[#C2410C]/25 bg-[#FFF3E8]"
          : "border-[rgba(55,50,47,0.12)] bg-[#FFFFFF]"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-1.5 uppercase tracking-widest text-[10px] text-muted-foreground">
          <WalletIcon className="size-3" />
          Wallet · available
        </span>
        <span className="font-medium tabular-nums text-[#37322F]">
          {formatInr(availableMicros)}
        </span>
      </div>
      {willActivate && budgetMicros > 0 && (
        <div className="mt-1 flex items-center justify-between gap-3">
          <span className="uppercase tracking-widest text-[10px] text-muted-foreground">
            Will reserve on activate
          </span>
          <span
            className={`font-medium tabular-nums ${
              insufficient ? "text-[#9A3412]" : "text-[#37322F]/75"
            }`}
          >
            {formatInr(budgetMicros)}
          </span>
        </div>
      )}
      {insufficient && (
        <div className="mt-1.5 flex items-center justify-between gap-3 text-[11px] text-[#9A3412]">
          <span className="flex items-center gap-1.5">
            <TriangleWarningIcon className="size-3" />
            Top up your ad wallet to launch this campaign.
          </span>
          <Link
            href="/dashboard/settings?tab=wallet"
            className="underline underline-offset-2 hover:no-underline"
          >
            Add funds
          </Link>
        </div>
      )}
    </div>
  )
}
