import type { AdGroupDetail } from '@/lib/adGroupDetail'

import { AdGroupAdsCard } from './AdGroupAdsCard'

type Creative = AdGroupDetail['campaign']['creatives'][number]

/** This ad group's own ads, and the campaign's ads that serve in every ad group (audit #23). */
function splitAds(adGroup: AdGroupDetail): { own: Creative[]; shared: Creative[] } {
  const { creatives, linkedCreatives } = adGroup.campaign
  return {
    own: creatives.filter(c => c.adGroupId === adGroup.id),
    shared: [
      ...creatives.filter(c => c.adGroupId === null),
      ...linkedCreatives.map(l => l.creative),
    ],
  }
}

interface AdGroupAdsSectionProps {
  adGroup: AdGroupDetail
}

export function AdGroupAdsSection({ adGroup }: AdGroupAdsSectionProps): React.JSX.Element {
  const { own, shared } = splitAds(adGroup)
  const newAd = `/dashboard/ads/new?campaign=${adGroup.campaign.id}`
  return (
    <>
      <AdGroupAdsCard
        title="Ads in this ad group"
        hint="Shown only to this ad group's audience."
        creatives={own}
        newAdHref={`${newAd}&adGroup=${adGroup.id}`}
        emptyTitle="No ads in this ad group yet"
      />
      {shared.length > 0 && (
        <AdGroupAdsCard
          title="Campaign-wide ads"
          hint="Not tied to one ad group, so they also serve here."
          creatives={shared}
          newAdHref={newAd}
          emptyTitle="No campaign-wide ads"
        />
      )}
    </>
  )
}
