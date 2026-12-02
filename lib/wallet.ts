import { cache } from "react"
import { prisma } from "@/lib/prisma"
import type { Wallet, WalletTransaction } from "@prisma/client"
import type { WalletSummary, WalletTxRow } from "@/components/wallet/types"

export const getOrCreateWallet = cache(async (advertiserId: string): Promise<Wallet> => {
  const existing = await prisma.wallet.findUnique({ where: { advertiserId } })
  if (existing) return existing
  return prisma.wallet.create({ data: { advertiserId } })
})

export function toWalletSummary(w: Wallet): WalletSummary {
  return {
    balanceMicros: Number(w.balanceMicros),
    pendingMicros: Number(w.pendingMicros),
    reservedMicros: Number(w.reservedMicros),
    totalDepositedMicros: Number(w.totalDepositedMicros),
    totalSpentMicros: Number(w.totalSpentMicros),
  }
}

export function toWalletTxRow(tx: WalletTransaction): WalletTxRow {
  return {
    id: tx.id,
    type: tx.type,
    status: tx.status,
    amountMicros: Number(tx.amountMicros),
    description: tx.description,
    source: tx.source,
    reference: tx.reference,
    occurredAt: tx.occurredAt.toISOString(),
  }
}

export interface WalletPageData {
  wallet: WalletSummary
  transactions: WalletTxRow[]
}

export async function loadWalletPageData(advertiserId: string): Promise<WalletPageData> {
  const wallet = await getOrCreateWallet(advertiserId)
  const transactions = await prisma.walletTransaction.findMany({
    where: { walletId: wallet.id },
    orderBy: { occurredAt: "desc" },
    take: 25,
  })
  return { wallet: toWalletSummary(wallet), transactions: transactions.map(toWalletTxRow) }
}
