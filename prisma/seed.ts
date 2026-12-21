/* eslint-disable no-console */
// Demo seed: INR micros everywhere (1 ₹ = 1,000,000 micros). Creates demo
// campaigns with 30 days of metrics for the first user's advertiser, plus a
// demo publisher with earnings, statements and payouts.
import { AttrEventType, CampaignStatus, Objective, PrismaClient, Vertical } from '@prisma/client'
import { createHash } from 'node:crypto'

import { seedPublisherPayouts } from './seed-publisher'

const prisma = new PrismaClient()

const MICROS = 1_000_000
const DAY_MS = 24 * 60 * 60 * 1000

interface DemoCampaign {
  name: string
  vertical: Vertical
  objective: Objective
  budgetInr: number
  bidInr: number
}

const DEMOS: DemoCampaign[] = [
  {
    name: 'Diwali Sale 2026',
    vertical: Vertical.ECOMMERCE,
    objective: Objective.TRAFFIC,
    budgetInr: 50_000,
    bidInr: 120,
  },
  {
    name: 'Credit Card Sign-ups',
    vertical: Vertical.FINANCE,
    objective: Objective.CONVERSIONS,
    budgetInr: 35_000,
    bidInr: 180,
  },
  {
    name: 'Online Course Launch',
    vertical: Vertical.EDUCATION,
    objective: Objective.AWARENESS,
    budgetInr: 20_000,
    bidInr: 90,
  },
  {
    name: 'Mobile Game Installs',
    vertical: Vertical.GAMING,
    objective: Objective.CONVERSIONS,
    budgetInr: 15_000,
    bidInr: 150,
  },
  {
    name: 'Weekend Getaways',
    vertical: Vertical.TRAVEL,
    objective: Objective.AWARENESS,
    budgetInr: 8_000,
    bidInr: 80,
  },
]

function daysAgo(n: number): Date {
  const d = new Date()
  d.setUTCHours(0, 0, 0, 0)
  d.setUTCDate(d.getUTCDate() - n)
  return d
}

async function seedCampaignDay(
  campaignId: string,
  bidMicros: number,
  dayOffset: number,
): Promise<void> {
  const date = daysAgo(dayOffset)
  const impressions = Math.floor((800 + Math.random() * 400) * (50 + Math.random() * 80))
  const clicks = Math.floor(impressions * (0.02 + Math.random() * 0.04))
  const conversions = Math.floor(clicks * (0.03 + Math.random() * 0.05))
  const spendMicros = BigInt(Math.floor((impressions / 1000) * bidMicros))
  await prisma.metricDaily.create({
    data: { campaignId, date, impressions, clicks, conversions, spendMicros },
  })
  for (let j = 0; j < 3; j++) {
    await prisma.attributionEvent.create({
      data: {
        campaignId,
        visitorHash: createHash('sha256')
          .update(`demo-${campaignId}-${dayOffset}-${j}`)
          .digest('hex'),
        eventType: j === 0 ? AttrEventType.CONVERSION : AttrEventType.CLICK,
        occurredAt: date,
      },
    })
  }
}

async function seedCampaigns(advertiserId: string): Promise<void> {
  console.log('Seeding demo campaigns…')
  for (const d of DEMOS) {
    const bidMicros = d.bidInr * MICROS
    const c = await prisma.campaign.create({
      data: {
        advertiserId,
        name: d.name,
        vertical: d.vertical,
        objective: d.objective,
        status: CampaignStatus.ACTIVE,
        budgetMicros: BigInt(d.budgetInr * MICROS),
        bidMicros: BigInt(bidMicros),
        frequencyCapPerUser: 5,
        frequencyCapHours: 24,
        startDate: new Date(Date.now() - 30 * DAY_MS),
        targeting: { create: { deviceTypes: ['DESKTOP', 'MOBILE'], geos: ['IN', 'AE', 'SG'] } },
      },
    })
    for (let i = 29; i >= 0; i--) await seedCampaignDay(c.id, bidMicros, i)
  }
  console.log(`Seeded ${DEMOS.length} demo campaigns with 30 days of metrics.`)
}

async function main(): Promise<void> {
  const firstUser = await prisma.user.findFirst({ orderBy: { createdAt: 'asc' } })
  if (!firstUser) {
    console.log('No user yet — sign up first, then re-run seed for demo campaigns.')
    return
  }

  // The user's oldest advertising account, or a first one with its OWNER
  // membership if they have none.
  const owned = await prisma.advertiser.findFirst({
    where: { userId: firstUser.id },
    orderBy: { createdAt: 'asc' },
  })
  const advertiser =
    owned ??
    (await prisma.advertiser.create({
      data: {
        userId: firstUser.id,
        projectName: firstUser.name || 'Demo Project',
        businessType: 'ECOMMERCE',
        members: { create: { userId: firstUser.id, role: 'OWNER' } },
      },
    }))

  const existing = await prisma.campaign.count({ where: { advertiserId: advertiser.id } })
  if (existing > 0) {
    console.log(`Advertiser already has ${existing} campaigns — skipping demo campaigns.`)
  } else {
    await seedCampaigns(advertiser.id)
  }
  await seedPublisherPayouts(prisma, firstUser.id, firstUser.name)
}

main()
  .catch((e: unknown) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
