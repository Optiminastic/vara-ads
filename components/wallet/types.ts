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
  estimatedTime: string
  feeLabel: string
  enabled: boolean
}

export const FUNDING_METHODS: FundingMethod[] = [
  {
    id: "upi",
    name: "UPI",
    description: "UPI/card payments coming soon. Pay from any UPI app to top up your wallet in rupees.",
    estimatedTime: "Instant",
    feeLabel: "No fee",
    enabled: false,
  },
  {
    id: "card",
    name: "Credit / Debit card",
    description: "UPI/card payments coming soon. Top up instantly with Visa, Mastercard or RuPay.",
    estimatedTime: "Instant",
    feeLabel: "Card fees may apply",
    enabled: false,
  },
  {
    id: "netbanking",
    name: "Net banking",
    description: "Coming soon. Pay directly from your bank account.",
    estimatedTime: "Same day",
    feeLabel: "No fee",
    enabled: false,
  },
]
