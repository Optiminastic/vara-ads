import type { WalletTxStatus, WalletTxType } from '@prisma/client'

// Client-safe wallet shapes: every amount is INR micros as a plain number
// (Prisma's BigInt columns are converted on the server before crossing into
// client components or JSON).
export interface WalletSummary {
  balanceMicros: number
  pendingMicros: number
  reservedMicros: number
  totalDepositedMicros: number
  totalSpentMicros: number
}

export interface WalletTxRow {
  id: string
  type: WalletTxType
  status: WalletTxStatus
  amountMicros: number
  description: string
  source: string
  reference: string | null
  occurredAt: string
}
