import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'

import { AdGroupActions } from '@/components/ad-groups/components/AdGroupActions'
import { AdGroupConfigCard } from '@/components/ad-groups/components/AdGroupConfigCard'
import { AdGroupTargetingCard } from '@/components/ad-groups/components/AdGroupTargetingCard'
import { CreativeGallery } from '@/components/ads/components/CreativeGallery'
import { AssetAssignmentCard } from '@/components/assets/AssetAssignmentCard'
import { AssetLibraryProvider } from '@/components/assets/AssetLibraryContext'
import { StatusBadge } from '@/components/campaigns/components/StatusBadge'
import { Card, CardContent } from '@/components/ui/card'
import { ChevronLeftIcon } from '@/icons'
import { type AdGroupDetail, loadAdGroupDetail } from '@/lib/adGroupDetail'
import { requireAdvertiser } from '@/lib/advertiser'
import { loadAssetLibrary, loadAssetSelection } from '@/lib/assetLibraryData'
import { formatInr } from '@/lib/money'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Ad group' }

interface Props {
  params: Promise<{ id: string }>
}

interface AdGroupProps {
  adGroup: AdGroupDetail
}

function AdGroupHeader({ adGroup }: AdGroupProps): React.JSX.Element {
  return (
    <div className="border-b border-[rgba(55,50,47,0.12)] pb-3 shadow-[0_1px_0_rgba(255,255,255,0.6)]">
      <Link
        href="/dashboard/ad-groups"
        className="text-muted-foreground inline-flex items-center gap-1 text-[11px] transition-colors hover:text-[#37322F]"
      >
        <ChevronLeftIcon className="size-3" />
        Ad Groups
      </Link>
      <div className="mt-1.5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate text-[22px] leading-none font-medium tracking-tight text-[#37322F]">
              {adGroup.name}
            </h1>
            <StatusBadge status={adGroup.status} />
          </div>
          <p className="text-muted-foreground mt-1.5 text-[11px]">
            Campaign:{' '}
            <Link
              href={`/dashboard/campaigns/${adGroup.campaign.id}`}
              className="font-medium text-[#37322F] hover:underline"
            >
              {adGroup.campaign.name}
            </Link>
            {' · '}
            {formatInr(Number(adGroup.bidMicros))} {adGroup.pricingModel}
            {' · '}
            {adGroup.bidStrategy.replace(/_/g, ' ').toLowerCase()}
          </p>
        </div>
        <AdGroupActions id={adGroup.id} status={adGroup.status} />
      </div>
    </div>
  )
}

type CampaignCreative = AdGroupDetail['campaign']['creatives'][number]

interface CampaignCreativesCardProps {
  campaignId: string
  creatives: CampaignCreative[]
}

function CampaignCreativesCard({
  campaignId,
  creatives,
}: CampaignCreativesCardProps): React.JSX.Element {
  return (
    <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <div className="flex items-center justify-between border-b border-[rgba(55,50,47,0.12)] px-3.5 py-2">
        <h3 className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">
          Creatives in campaign
        </h3>
        <span className="text-muted-foreground text-[10px] tabular-nums">{creatives.length}</span>
      </div>
      <CardContent className="p-3.5">
        <CreativeGallery
          creatives={creatives}
          newAdHref={`/dashboard/ads/new?campaign=${campaignId}`}
          emptyTitle="No creatives in this campaign yet"
        />
      </CardContent>
    </Card>
  )
}

export default async function AdGroupDetailPage({ params }: Props): Promise<React.JSX.Element> {
  const { id } = await params
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const advertiser = await requireAdvertiser(session.user.id)

  const adGroup = await loadAdGroupDetail(id, advertiser.id)
  if (!adGroup) notFound()
  const [library, assets] = await Promise.all([
    loadAssetLibrary(advertiser.id),
    loadAssetSelection({ adGroupId: adGroup.id }),
  ])

  const creatives = [
    ...adGroup.campaign.creatives,
    ...adGroup.campaign.linkedCreatives.map(l => l.creative),
  ]

  return (
    <div className="flex flex-col gap-3 p-3">
      <AdGroupHeader adGroup={adGroup} />

      <div className="grid gap-3 lg:grid-cols-2">
        <AdGroupConfigCard adGroup={adGroup} />

        <AdGroupTargetingCard adGroup={adGroup} />
      </div>

      <AssetLibraryProvider library={library}>
        <AssetAssignmentCard
          target={{ kind: 'adGroup', id: adGroup.id }}
          initial={assets}
          description="Folders and files used by this ad group only."
        />
      </AssetLibraryProvider>

      <CampaignCreativesCard campaignId={adGroup.campaign.id} creatives={creatives} />
    </div>
  )
}
