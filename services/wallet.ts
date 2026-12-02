import type { WalletSummary, WalletTxRow } from "@/components/wallet/types"

export interface WalletApiResponse {
  wallet: WalletSummary
  transactions: WalletTxRow[]
}

export interface DemoTopUpResponse {
  ok: true
  addedMicros: number
  balanceMicros: number
}

async function jsonOrThrow<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string }
    throw new Error(body.error ?? `Request failed: ${res.status}`)
  }
  return res.json() as Promise<T>
}

export async function getWallet(): Promise<WalletApiResponse> {
  return jsonOrThrow(
    await fetch("/api/wallet", { cache: "no-store", credentials: "same-origin" }),
  )
}

// Dev-only: adds fake INR balance through the Next.js demo route. The route
// refuses to run in production.
export async function demoTopUp(amountMicros: number): Promise<DemoTopUpResponse> {
  return jsonOrThrow(
    await fetch("/api/wallet/demo-topup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ amountMicros }),
    }),
  )
}
