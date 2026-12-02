import type { WalletTxStatus, WalletTxType } from "@prisma/client"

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

export type FundingMethodId = "upi" | "card" | "netbanking"

export interface FundingMethod {
  id: FundingMethodId
  name: string
  description: string
}

export const FUNDING_METHODS: FundingMethod[] = [
  { id: "upi", name: "UPI", description: "Pay from any UPI app." },
  { id: "card", name: "Credit / Debit card", description: "Visa, Mastercard, RuPay." },
  { id: "netbanking", name: "Net banking", description: "Pay from your bank account." },
]
