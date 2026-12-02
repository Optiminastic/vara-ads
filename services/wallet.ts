import type { WalletSummary, WalletTxRow } from "@/components/wallet/types"

export interface WalletApiResponse {
  wallet: WalletSummary
  transactions: WalletTxRow[]
}

async function jsonOrThrow<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string }
    throw new Error(body.error ?? `Request failed: ${res.status}`)
  }
  return res.json() as Promise<T>
}

export async function getWallet(): Promise<WalletApiResponse> {
  return jsonOrThrow(await fetch("/api/wallet", { cache: "no-store" }))
}
