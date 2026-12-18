'use client'

import { CopyCampaignDialog } from '@/components/google-ads/CopyCampaignDialog'
import { useCopyMetaAdsCampaign } from '@/hooks/useCopyMetaAdsCampaign'

import { type MetaCampaignRow, suggestedMetaBudgetInr } from './importedTypes'

interface Props {
  campaign: MetaCampaignRow
  currency: string
}

/** "Copy to Varaads": makes a one-time draft copy of a Meta campaign. */
export function MetaCopyCampaignButton({ campaign, currency }: Props): React.JSX.Element {
  const run = useCopyMetaAdsCampaign(campaign.id)
  return (
    <CopyCampaignDialog
      name={campaign.name}
      platform="Meta"
      groups="ad sets (as ad groups)"
      copied={campaign.copiedCampaignId !== null}
      suggestedBudgetInr={suggestedMetaBudgetInr(campaign, currency)}
      run={run}
    />
  )
}
