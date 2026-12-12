import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import type { Payout, Placement, PublisherPaymentProfile } from '@prisma/client'

import { GetStartedSection } from '@/components/ssp/home/GetStartedSection'
import { LivePayoutsCard } from '@/components/ssp/home/LivePayoutsCard'
import { DashboardHeader } from '@/components/ssp/home/SspDashboardHeader'
import { DashboardStats, type EarningsTotals } from '@/components/ssp/home/SspDashboardStats'
import { TopPlacementsCard } from '@/components/ssp/home/TopPlacementsCard'
import { SavedPaymentProfileSchema } from '@/components/ssp/home/types'
import { prisma } from '@/lib/prisma'
import { requirePublisher } from '@/lib/publisher'
import { getOrCreatePublisherWallet } from '@/lib/publisherWallet'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: { absolute: 'Overview · Varaads SSP' } }

type DashboardData = [
  Placement[],
  Payout[],
  { _sum: EarningsTotals },
  PublisherPaymentProfile | null,
  { id: string } | null,
]

async function loadDashboard(userId: string): Promise<DashboardData> {
  const publisher = await requirePublisher(userId)
  const wallet = await getOrCreatePublisherWallet(publisher.id)
  const since = new Date()
  since.setUTCDate(since.getUTCDate() - 30)

  return Promise.all([
    prisma.placement.findMany({
      where: { publisherId: publisher.id },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    prisma.payout.findMany({
      where: { publisherWalletId: wallet.id },
      orderBy: { initiatedAt: 'desc' },
      take: 4,
    }),
    prisma.publisherEarning.aggregate({
      where: { publisherWalletId: wallet.id, date: { gte: since } },
      _sum: { netMicros: true, impressions: true, clicks: true },
    }),
    prisma.publisherPaymentProfile.findUnique({ where: { publisherId: publisher.id } }),
    prisma.publisherSite.findFirst({
      where: { publisherId: publisher.id, status: 'READY' },
      select: { id: true },
    }),
  ])
}

export default async function SspDashboardPage(): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/ssp/sign-in')

  const [placements, recentPayouts, earningsAgg, paymentProfile, readySite] = await loadDashboard(
    session.user.id,
  )

  return (
    <div className="flex flex-col gap-3 p-3">
      <DashboardHeader firstName={session.user.name?.split(' ')[0] || 'there'} />

      <GetStartedSection
        paymentProfile={paymentProfile ? SavedPaymentProfileSchema.parse(paymentProfile) : null}
        siteReady={readySite !== null}
      />

      <DashboardStats totals={earningsAgg._sum} />

      <div className="grid grid-cols-1 gap-2 lg:grid-cols-3">
        <TopPlacementsCard placements={placements} />
        <LivePayoutsCard payouts={recentPayouts} />
      </div>
    </div>
  )
}
