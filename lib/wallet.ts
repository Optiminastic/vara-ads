import { cache } from 'react'

import type { Wallet, WalletTransaction } from '@prisma/client'

import type { WalletSummary, WalletTxRow } from '@/components/wallet/types'
import { prisma } from '@/lib/prisma'

/** The user's INR wallet, shared by all their advertising accounts. */
export const getOrCreateWallet = cache(
  async (userId: string): Promise<Wallet> =>
    prisma.wallet.upsert({
      where: { userId_currency: { userId, currency: 'INR' } },
      create: { userId, currency: 'INR' },
      update: {},
    }),
)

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

export async function loadWalletPageData(userId: string): Promise<WalletPageData> {
  const wallet = await getOrCreateWallet(userId)
  const transactions = await prisma.walletTransaction.findMany({
    where: { walletId: wallet.id },
    orderBy: { occurredAt: 'desc' },
    take: 25,
  })
  return { wallet: toWalletSummary(wallet), transactions: transactions.map(toWalletTxRow) }
}
