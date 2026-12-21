import type { AccountMembership, WorkspaceInfo } from '@/components/settings/types'
import { defaultAdvertiserId, listMyAdvertisers } from '@/lib/advertiser'
import { prisma } from '@/lib/prisma'
import { loadSignInMethods } from '@/lib/securityData'
import { loadWalletPageData } from '@/lib/wallet'

interface SettingsData {
  workspace: WorkspaceInfo
  membership: AccountMembership
  methods: string[]
  totalCampaigns: number
  activeCampaigns: number
  spendMicros30d: number
  wallet: Awaited<ReturnType<typeof loadWalletPageData>>
}

interface Ids {
  userId: string
  advertiserId: string
}

async function loadMembership(userId: string, advertiserId: string): Promise<AccountMembership> {
  const [mine, defaultId] = await Promise.all([
    listMyAdvertisers(userId),
    defaultAdvertiserId(userId),
  ])
  const me = mine.find(m => m.advertiser.id === advertiserId)
  return {
    role: me?.role ?? 'MEMBER',
    status: me?.advertiser.status ?? 'ACTIVE',
    isDefault: defaultId === advertiserId,
  }
}

/** Everything the DSP account settings page shows, read in parallel. */
export async function loadSettingsData({ userId, advertiserId }: Ids): Promise<SettingsData> {
  const since = new Date()
  since.setDate(since.getDate() - 30)
  const [workspace, methods, totalCampaigns, activeCampaigns, spend, wallet] = await Promise.all([
    prisma.advertiser.findUniqueOrThrow({
      where: { id: advertiserId },
      select: {
        id: true,
        projectName: true,
        websiteUrl: true,
        businessType: true,
        contactEmail: true,
        telegramHandle: true,
        discordHandle: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    loadSignInMethods(userId),
    prisma.campaign.count({ where: { advertiserId } }),
    prisma.campaign.count({ where: { advertiserId, status: 'ACTIVE' } }),
    prisma.metricDaily.aggregate({
      where: { campaign: { advertiserId }, date: { gte: since } },
      _sum: { spendMicros: true },
    }),
    loadWalletPageData(userId),
  ])
  const spendMicros30d = Number(spend._sum.spendMicros ?? 0)
  const membership = await loadMembership(userId, advertiserId)
  return { workspace, membership, methods, totalCampaigns, activeCampaigns, spendMicros30d, wallet }
}
