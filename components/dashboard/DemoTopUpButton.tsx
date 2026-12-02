"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { BoxPlusIcon } from "@/icons"
import { formatInr, inrToMicros } from "@/lib/money"
import { demoTopUp } from "@/services/wallet"

interface Props {
  amountMicros?: number
}

const DEFAULT_AMOUNT_MICROS = inrToMicros(1_00_000) // ₹1 lakh

// Dev-only button next to the wallet pill. Calls the demo top-up route and
// refreshes the dashboard so the new balance shows. Hidden in production at
// render time AND the route itself refuses to run there.
export function DemoTopUpButton({ amountMicros = DEFAULT_AMOUNT_MICROS }: Props): React.JSX.Element | null {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  if (process.env.NODE_ENV === "production") return null

  const amountLabel = `+${formatInr(amountMicros, { compact: true })}`

  const handleClick = async (): Promise<void> => {
    if (busy) return
    setBusy(true)
    setErr(null)
    try {
      await demoTopUp(amountMicros)
      router.refresh()
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Top-up failed")
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleClick()}
      disabled={busy}
      title={err ?? `Demo: add ${amountLabel} to your wallet balance`}
      className={`group inline-flex items-center gap-1 h-7 rounded-full border border-dashed px-2.5 text-[10.5px] font-medium tabular-nums transition-colors disabled:opacity-60 ${
        err
          ? "border-red-300 text-red-600 bg-red-50/60"
          : "border-[#1F40CD]/40 text-[#1F40CD] bg-[#1F40CD]/[0.04] hover:bg-[#1F40CD]/[0.08] hover:border-[#1F40CD]"
      }`}
    >
      <BoxPlusIcon className="size-3" />
      {busy ? "Adding…" : err ? "Retry" : `Demo ${amountLabel}`}
    </button>
  )
}
