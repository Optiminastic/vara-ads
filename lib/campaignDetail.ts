import { prisma } from "@/lib/prisma"
import type { CampaignStatus, Objective, Vertical, PricingModel, Pacing } from "@prisma/client"

export interface CampaignDetail {
  id: string
  name: string
  status: CampaignStatus
  vertical: Vertical
  objective: Objective
  pricingModel: PricingModel
  pacing: Pacing
  budgetMicros: number
  dailyCapMicros: number | null
  bidMicros: number
  startDate: Date
  endDate: Date | null
  adGroupsCount: number
  creativesCount: number
  spentMicros: number
  impressions: number
  clicks: number
}

export async function fetchCampaignDetail(
  advertiserId: string,
  campaignId: string,
  sinceDate: Date,
): Promise<CampaignDetail | null> {
  const c = await prisma.campaign.findFirst({
    where: { id: campaignId, advertiserId },
    include: {
      _count: { select: { adGroups: true, creatives: true } },
      metrics: {
        where: { date: { gte: sinceDate } },
        select: { spendMicros: true, impressions: true, clicks: true },
      },
    },
  })
  if (!c) return null

  const spentMicros = c.metrics.reduce((a, m) => a + Number(m.spendMicros), 0)
  const impressions = c.metrics.reduce((a, m) => a + m.impressions, 0)
  const clicks = c.metrics.reduce((a, m) => a + m.clicks, 0)

  return {
    id: c.id,
    name: c.name,
    status: c.status,
    vertical: c.vertical,
    objective: c.objective,
    pricingModel: c.pricingModel,
    pacing: c.pacing,
    budgetMicros: Number(c.budgetMicros),
    dailyCapMicros: c.dailyCapMicros === null ? null : Number(c.dailyCapMicros),
    bidMicros: Number(c.bidMicros),
    startDate: c.startDate,
    endDate: c.endDate,
    adGroupsCount: c._count.adGroups,
    creativesCount: c._count.creatives,
    spentMicros,
    impressions,
    clicks,
  }
}
