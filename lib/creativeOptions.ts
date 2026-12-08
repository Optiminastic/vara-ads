import type { CreativeOption } from '@/components/creatives/types'
import { prisma } from '@/lib/prisma'

/** Every creative of the advertiser, with the campaign it was made in. */
export async function loadCreativeOptions(advertiserId: string): Promise<CreativeOption[]> {
  const rows = await prisma.creative.findMany({
    where: { campaign: { advertiserId } },
    include: { campaign: { select: { name: true, status: true } } },
    orderBy: { createdAt: 'desc' },
    take: 500,
  })
  return rows.map(c => ({
    id: c.id,
    name: c.name,
    format: c.format,
    width: c.width,
    height: c.height,
    assetUrl: c.assetUrl,
    campaignId: c.campaignId,
    campaignName: c.campaign.name,
    campaignStatus: c.campaign.status,
  }))
}

/** Creatives a campaign reuses from other campaigns. */
export async function loadLinkedCreativeIds(campaignId: string): Promise<string[]> {
  const rows = await prisma.campaignCreative.findMany({
    where: { campaignId },
    select: { creativeId: true },
  })
  return rows.map(r => r.creativeId)
}
