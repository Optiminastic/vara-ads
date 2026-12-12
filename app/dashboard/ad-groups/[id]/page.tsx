import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'

import { AdGroupActions } from '@/components/ad-groups/components/AdGroupActions'
import { AdGroupAdsSection } from '@/components/ad-groups/components/AdGroupAdsSection'
import { AdGroupConfigCard } from '@/components/ad-groups/components/AdGroupConfigCard'
import { AdGroupTargetingCard } from '@/components/ad-groups/components/AdGroupTargetingCard'
import { AssetAssignmentCard } from '@/components/assets/AssetAssignmentCard'
import { AssetLibraryProvider } from '@/components/assets/AssetLibraryContext'
import { StatusBadge } from '@/components/campaigns/components/StatusBadge'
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

      <AdGroupAdsSection adGroup={adGroup} />
    </div>
  )
}
