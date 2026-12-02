import { cache } from 'react'

import type { PublisherWallet } from '@prisma/client'

import {
  type EarningRow,
  type PayoutRow,
  type PublisherWalletView,
  type StatementRow,
  numberifyMicros,
} from '@/components/ssp/payouts/types'
import { prisma } from '@/lib/prisma'

export const getOrCreatePublisherWallet = cache(
  async (publisherId: string): Promise<PublisherWallet> => {
    const existing = await prisma.publisherWallet.findUnique({ where: { publisherId } })
    if (existing) return existing
    return prisma.publisherWallet.create({ data: { publisherId } })
  },
)

export interface Earnings30d {
  grossMicros: number
  netMicros: number
  impressions: number
  clicks: number
}

export interface PayoutPageData {
  wallet: PublisherWalletView
  earnings: EarningRow[]
  statements: StatementRow[]
  payouts: PayoutRow[]
  earnings30d: Earnings30d
}

function thirtyDaysAgo(): Date {
  const since = new Date()
  since.setUTCHours(0, 0, 0, 0)
  since.setUTCDate(since.getUTCDate() - 30)
  return since
}

export async function loadPayoutPageData(publisherId: string): Promise<PayoutPageData> {
  const wallet = await getOrCreatePublisherWallet(publisherId)
  const where = { publisherWalletId: wallet.id }

  const [earnings, statements, payouts, agg] = await Promise.all([
    prisma.publisherEarning.findMany({
      where,
      orderBy: { date: 'desc' },
      take: 25,
      include: { placement: { select: { id: true, name: true, format: true } } },
    }),
    prisma.publisherStatement.findMany({ where, orderBy: { periodStart: 'desc' }, take: 12 }),
    prisma.payout.findMany({ where, orderBy: { initiatedAt: 'desc' }, take: 25 }),
    prisma.publisherEarning.aggregate({
      where: { ...where, date: { gte: thirtyDaysAgo() } },
      _sum: { grossMicros: true, netMicros: true, impressions: true, clicks: true },
    }),
  ])

  return {
    wallet: numberifyMicros(wallet),
    earnings: earnings.map(numberifyMicros),
    statements: statements.map(numberifyMicros),
    payouts: payouts.map(numberifyMicros),
    earnings30d: {
      grossMicros: Number(agg._sum.grossMicros ?? 0),
      netMicros: Number(agg._sum.netMicros ?? 0),
      impressions: agg._sum.impressions ?? 0,
      clicks: agg._sum.clicks ?? 0,
    },
  }
}

export interface RevShareSplit {
  grossMicros: number
  feeMicros: number
  netMicros: number
}

export function applyRevShare(grossMicros: number, revShareBps: number): RevShareSplit {
  const netMicros = Math.floor((grossMicros * revShareBps) / 10_000)
  const feeMicros = grossMicros - netMicros
  return { grossMicros, feeMicros, netMicros }
}
