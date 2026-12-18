'use client'

import { useCopyGoogleAdsCampaign } from '@/hooks/useCopyGoogleAdsCampaign'

import { CopyCampaignDialog } from './CopyCampaignDialog'
import { type ImportedCampaignRow, isSearchCampaign, suggestedBudgetInr } from './importedTypes'

interface Props {
  campaign: ImportedCampaignRow
  currency: string
}

/** "Copy to Varaads": makes a one-time draft copy of a Google Ads campaign. */
export function CopyCampaignButton({ campaign, currency }: Props): React.JSX.Element {
  const run = useCopyGoogleAdsCampaign(campaign.id)
  if (isSearchCampaign(campaign)) {
    return (
      <span className="text-muted-foreground text-[11px]">
        Search ads can&apos;t run on Varaads
      </span>
    )
  }
  return (
    <CopyCampaignDialog
      name={campaign.name}
      platform="Google Ads"
      groups="ad groups"
      copied={campaign.copiedCampaignId !== null}
      suggestedBudgetInr={suggestedBudgetInr(campaign, currency)}
      run={run}
    />
  )
}
