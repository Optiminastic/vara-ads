/* eslint-disable no-console */
// Demo publisher seed (SSP side): placements, 90 days of earnings, monthly
// statements and settled payouts. All amounts are INR micros.
import { createHash } from "node:crypto"

import { AdFormat, EarningStatus, PayoutStatus, PlacementStatus, StatementStatus } from "@prisma/client"
import type { Placement, PrismaClient, PublisherWallet } from "@prisma/client"

const MICROS = 1_000_000
const DAY_MS = 24 * 60 * 60 * 1000

function daysAgo(n: number): Date {
  const d = new Date()
  d.setUTCHours(0, 0, 0, 0)
  d.setUTCDate(d.getUTCDate() - n)
  return d
}

const PLACEMENT_SPECS: Array<{ name: string; format: AdFormat }> = [
  { name: "homepage_top", format: AdFormat.BANNER },
  { name: "sidebar_native", format: AdFormat.NATIVE },
  { name: "article_interstitial", format: AdFormat.INTERSTITIAL },
]

async function seedPlacements(prisma: PrismaClient, publisherId: string): Promise<Placement[]> {
  return Promise.all(
    PLACEMENT_SPECS.map((spec) =>
      prisma.placement.upsert({
        where: { id: `seed-${publisherId}-${spec.name}` },
        create: {
          id: `seed-${publisherId}-${spec.name}`,
          publisherId,
          name: spec.name,
          format: spec.format,
          status: PlacementStatus.LIVE,
          floorCpmMicros: BigInt(25 * MICROS),
        },
        update: {},
      }),
    ),
  )
}

interface EarningTotals {
  gross: number
  net: number
  impressions: number
  clicks: number
}

interface SeedCtx {
  prisma: PrismaClient
  wallet: PublisherWallet
}

async function seedEarnings({ prisma, wallet }: SeedCtx, placements: Placement[]): Promise<EarningTotals> {
  const totals: EarningTotals = { gross: 0, net: 0, impressions: 0, clicks: 0 }
  for (let i = 89; i >= 0; i--) {
    for (const placement of placements) {
      const impressions = Math.floor(2_000 + Math.random() * 6_000)
      const clicks = Math.floor(impressions * (0.015 + Math.random() * 0.03))
      const gross = Math.floor((impressions / 1_000) * (60 + Math.random() * 80) * MICROS)
      const net = Math.floor((gross * wallet.revShareBps) / 10_000)
      let status: EarningStatus = EarningStatus.PAID
      if (i < 30) status = EarningStatus.CLEARED
      if (i < 7) status = EarningStatus.PENDING
      await prisma.publisherEarning.create({
        data: {
          publisherWalletId: wallet.id,
          placementId: placement.id,
          date: daysAgo(i),
          impressions,
          clicks,
          grossMicros: BigInt(gross),
          feeMicros: BigInt(gross - net),
          netMicros: BigInt(net),
          status,
        },
      })
      totals.gross += gross
      totals.net += net
      totals.impressions += impressions
      totals.clicks += clicks
    }
  }
  return totals
}

async function sumNet(prisma: PrismaClient, walletId: string, status: EarningStatus): Promise<bigint> {
  const agg = await prisma.publisherEarning.aggregate({
    where: { publisherWalletId: walletId, status },
    _sum: { netMicros: true },
  })
  return agg._sum.netMicros ?? BigInt(0)
}

async function seedStatement({ prisma, wallet }: SeedCtx, totals: EarningTotals, m: number): Promise<void> {
  const periodEnd = daysAgo(m * 30 + 1)
  const periodStart = new Date(periodEnd.getTime() - 29 * DAY_MS)
  const status = m === 0 ? StatementStatus.OPEN : StatementStatus.PAID
  const gross = Math.floor(totals.gross / 9)
  const net = Math.floor((gross * wallet.revShareBps) / 10_000)
  const stmt = await prisma.publisherStatement.create({
    data: {
      publisherWalletId: wallet.id,
      periodStart,
      periodEnd,
      impressions: Math.floor(totals.impressions / 9),
      clicks: Math.floor(totals.clicks / 9),
      grossMicros: BigInt(gross),
      feeMicros: BigInt(gross - net),
      netMicros: BigInt(net),
      status,
      finalizedAt: status === StatementStatus.PAID ? periodEnd : null,
    },
  })
  if (status !== StatementStatus.PAID) return
  await prisma.payout.create({
    data: {
      publisherWalletId: wallet.id,
      statementId: stmt.id,
      amountMicros: BigInt(net),
      reference: `UTR${createHash("sha256").update(`payout-${stmt.id}`).digest("hex").slice(0, 12).toUpperCase()}`,
      status: PayoutStatus.CONFIRMED,
      settledAt: new Date(periodEnd.getTime() + DAY_MS),
    },
  })
}

export async function seedPublisherPayouts(
  prisma: PrismaClient,
  userId: string,
  userName: string,
): Promise<void> {
  const publisher = await prisma.publisher.upsert({
    where: { userId },
    create: { userId, siteName: userName ? `${userName}'s Network` : "Demo Network" },
    update: {},
  })
  const placements = await seedPlacements(prisma, publisher.id)
  const wallet = await prisma.publisherWallet.upsert({
    where: { publisherId: publisher.id },
    create: { publisherId: publisher.id, revShareBps: 7000 },
    update: {},
  })

  const existing = await prisma.publisherEarning.count({ where: { publisherWalletId: wallet.id } })
  if (existing > 0) {
    console.log(`Publisher already has ${existing} earnings — skipping.`)
    return
  }

  console.log("Seeding publisher earnings, statements, and payouts…")
  const ctx: SeedCtx = { prisma, wallet }
  const totals = await seedEarnings(ctx, placements)
  await prisma.publisherWallet.update({
    where: { id: wallet.id },
    data: {
      pendingMicros: await sumNet(prisma, wallet.id, EarningStatus.PENDING),
      availableMicros: await sumNet(prisma, wallet.id, EarningStatus.CLEARED),
      lifetimeEarnedMicros: BigInt(totals.net),
      lifetimePaidMicros: await sumNet(prisma, wallet.id, EarningStatus.PAID),
    },
  })
  for (let m = 0; m < 3; m++) await seedStatement(ctx, totals, m)
  console.log("Seeded publisher payout demo data.")
}
