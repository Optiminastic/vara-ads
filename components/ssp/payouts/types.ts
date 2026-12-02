import { z } from "zod"
import type {
  EarningStatus,
  Payout,
  PayoutStatus,
  Placement,
  PublisherEarning,
  PublisherStatement,
  PublisherWallet,
  StatementStatus,
} from "@prisma/client"

// Minimum payout the backend accepts, in rupees.
export const MIN_PAYOUT_INR = 500

export const WithdrawSchema = z.object({
  amountInr: z
    .number({ invalid_type_error: "Enter an amount in ₹" })
    .min(MIN_PAYOUT_INR, `Minimum payout is ₹${MIN_PAYOUT_INR}`),
})

export type WithdrawInput = z.infer<typeof WithdrawSchema>

// Prisma returns BigInt for *Micros columns; client components and JSON need numbers.
export type Numberified<T> = { [K in keyof T]: T[K] extends bigint ? number : T[K] }

export function numberifyMicros<T extends object>(row: T): Numberified<T> {
  const out: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(row)) {
    out[key] = typeof value === "bigint" ? Number(value) : value
  }
  return out as Numberified<T>
}

export type PublisherWalletView = Numberified<PublisherWallet>
export type PayoutRow = Numberified<Payout>
export type StatementRow = Numberified<PublisherStatement>
export type EarningRow = Numberified<PublisherEarning> & {
  placement: Pick<Placement, "id" | "name" | "format"> | null
}

export const EARNING_STATUS_LABELS: Record<EarningStatus, string> = {
  PENDING: "Pending",
  CLEARED: "Cleared",
  PAID: "Paid out",
  REVERSED: "Reversed",
}

export const EARNING_STATUS_TINT: Record<EarningStatus, string> = {
  PENDING: "bg-[#FFF3E8] text-[#C2410C] border-[rgba(194,65,12,0.2)]",
  CLEARED: "bg-[#EAF1FF] text-[#1E40AF] border-[rgba(30,64,175,0.2)]",
  PAID: "bg-[#E8F5E9] text-[#15803D] border-[rgba(21,128,61,0.2)]",
  REVERSED: "bg-[#FEF2F2] text-[#991B1B] border-[rgba(153,27,27,0.2)]",
}

export const STATEMENT_STATUS_LABELS: Record<StatementStatus, string> = {
  OPEN: "Open",
  FINALIZED: "Finalized",
  PAID: "Paid",
}

export const STATEMENT_STATUS_TINT: Record<StatementStatus, string> = {
  OPEN: "bg-[#FFF3E8] text-[#C2410C] border-[rgba(194,65,12,0.2)]",
  FINALIZED: "bg-[#EAF1FF] text-[#1E40AF] border-[rgba(30,64,175,0.2)]",
  PAID: "bg-[#E8F5E9] text-[#15803D] border-[rgba(21,128,61,0.2)]",
}

export const PAYOUT_STATUS_LABELS: Record<PayoutStatus, string> = {
  PENDING: "Pending",
  SUBMITTED: "Submitted",
  CONFIRMED: "Confirmed",
  FAILED: "Failed",
}

export const PAYOUT_STATUS_TINT: Record<PayoutStatus, string> = {
  PENDING: "bg-[#FFF3E8] text-[#C2410C] border-[rgba(194,65,12,0.2)]",
  SUBMITTED: "bg-[#EAF1FF] text-[#1E40AF] border-[rgba(30,64,175,0.2)]",
  CONFIRMED: "bg-[#E8F5E9] text-[#15803D] border-[rgba(21,128,61,0.2)]",
  FAILED: "bg-[#FEF2F2] text-[#991B1B] border-[rgba(153,27,27,0.2)]",
}
