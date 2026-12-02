import { NextResponse } from "next/server"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getOrCreateAdvertiser } from "@/lib/advertiser"
import { getOrCreateWallet } from "@/lib/wallet"
import { inrToMicros } from "@/lib/money"

// Demo top-up. Adds fake INR balance to the calling user's wallet ledger so
// they can create campaigns before real UPI / card payments exist.
//
// Hard-gated to non-production. The route literally refuses to run if
// NODE_ENV === "production" so a stray deploy can't be abused to mint
// balances on a real environment.
const MAX_TOPUP_MICROS = inrToMicros(1_00_00_000) // ₹1 crore — generous demo cap
const DEFAULT_TOPUP_MICROS = inrToMicros(1_00_000) // ₹1 lakh per click

export async function POST(req: Request): Promise<NextResponse> {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Disabled in production" }, { status: 403 })
  }

  try {
    const session = await auth.api.getSession({ headers: await headers() })
    if (!session) {
      return NextResponse.json({ error: "Not signed in" }, { status: 401 })
    }

    const body = (await req.json().catch(() => ({}))) as { amountMicros?: number }
    const requested = Number.isFinite(body.amountMicros) ? Number(body.amountMicros) : DEFAULT_TOPUP_MICROS
    const amount = BigInt(Math.max(1, Math.min(Math.floor(requested), MAX_TOPUP_MICROS)))

    const advertiser = await getOrCreateAdvertiser(session.user.id, session.user.name)
    const wallet = await getOrCreateWallet(advertiser.id)

    const updated = await prisma.$transaction(async (tx) => {
      const w = await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          balanceMicros: { increment: amount },
          totalDepositedMicros: { increment: amount },
        },
      })
      await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          type: "DEPOSIT",
          status: "COMPLETED",
          amountMicros: amount,
          description: "Demo top-up",
          source: "demo",
        },
      })
      return w
    })

    return NextResponse.json({
      ok: true,
      addedMicros: Number(amount),
      balanceMicros: Number(updated.balanceMicros),
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json({ error: `Top-up failed: ${message}` }, { status: 500 })
  }
}
