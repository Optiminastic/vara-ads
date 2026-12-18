'use client'

import { type CopyRun, useCopyImportedCampaign } from '@/hooks/useCopyImportedCampaign'
import { copyGoogleAdsCampaign } from '@/services/googleAds'

/** Runs "Copy to Varaads" for one imported Google Ads campaign. */
export function useCopyGoogleAdsCampaign(id: string): CopyRun {
  return useCopyImportedCampaign(values => copyGoogleAdsCampaign(id, values))
}
