import type { PayoutRow, StatementRow, WithdrawInput } from "@/components/ssp/payouts/types"

async function jsonOrThrow<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string }
    throw new Error(body.error ?? `Request failed: ${res.status}`)
  }
  return res.json() as Promise<T>
}

// Requests a payout of `amountInr` rupees. The backend creates a PENDING payout that the
// team reviews and sends to the publisher's registered bank account / UPI ID.
export async function submitWithdrawal(input: WithdrawInput): Promise<{ payout: PayoutRow }> {
  return jsonOrThrow(
    await fetch("/api/ssp/payouts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    }),
  )
}

// Admin-only (the API checks the admin role): closes the period for a publisher.
export async function finalizeStatement(publisherId: string): Promise<{ statement: StatementRow }> {
  return jsonOrThrow(
    await fetch("/api/ssp/statements/finalize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ publisherId }),
    }),
  )
}

// Admin-only (the API checks the admin role): marks a payout as sent, recording the bank / UPI transfer reference.
export async function confirmPayout(
  id: string,
  reference: string,
): Promise<{ payout: PayoutRow }> {
  return jsonOrThrow(
    await fetch(`/api/ssp/payouts/${id}/confirm`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference }),
    }),
  )
}
