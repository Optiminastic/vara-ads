import type { CampaignStatus, CreativeFormat } from '@prisma/client'

/** A creative the advertiser has made, as the picker shows it. */
export interface CreativeOption {
  id: string
  name: string
  format: CreativeFormat
  width: number
  height: number
  assetUrl: string
  campaignId: string
  campaignName: string
  campaignStatus: CampaignStatus
}
