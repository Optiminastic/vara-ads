'use client'

import { type CopyRun, useCopyImportedCampaign } from '@/hooks/useCopyImportedCampaign'
import { copyMetaAdsCampaign } from '@/services/metaAds'

/** Runs "Copy to Varaads" for one imported Meta campaign. */
export function useCopyMetaAdsCampaign(id: string): CopyRun {
  return useCopyImportedCampaign(values => copyMetaAdsCampaign(id, values))
}
