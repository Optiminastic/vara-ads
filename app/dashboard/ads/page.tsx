import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { EmptyState } from '@/components/EmptyState'
import { ListCard } from '@/components/ListCard'
import { ListPageHeader } from '@/components/ListPageHeader'
import { ListToolbar } from '@/components/ListToolbar'
import { CreativeListRow } from '@/components/ads/CreativeListRow'
import { ReviewStatusBadge } from '@/components/creatives/ReviewStatusBadge'
import { AdminReviewLink } from '@/components/review/AdminReviewLink'
import {
  ADS_SORT,
  FORMAT_FILTER,
  type ListedCreative,
  adsCampaignFilter,
  adsCsv,
  countActiveCreatives,
  loadActiveCreatives,
  parseAdsFilters,
} from '@/lib/adsList'
import { requireAdvertiser } from '@/lib/advertiser'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Creatives' }

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>
}

function AdsEmpty({ filtered }: { filtered: boolean }): React.JSX.Element {
  return (
    <EmptyState
      noun="active ads"
      filtered={filtered}
      clearHref="/dashboard/ads"
      hint="Ads appear here once their campaign is active. Drafts and paused campaigns are on the Campaigns page."
      action={{ href: '/dashboard/campaigns', label: 'View campaigns' }}
    />
  )
}

function AdsRows({ creatives }: { creatives: ListedCreative[] }): React.JSX.Element {
  return (
    <div className="divide-y divide-[rgba(55,50,47,0.07)]">
      {creatives.map(cr => (
        <CreativeListRow
          key={cr.id}
          creative={cr}
          badge={<ReviewStatusBadge status={cr.reviewStatus} />}
        />
      ))}
    </div>
  )
}

/** "New creative" pre-selects the campaign the list is filtered by. */
function newAdHref(campaign: string | undefined): string {
  return campaign ? `/dashboard/ads/new?campaign=${campaign}` : '/dashboard/ads/new'
}

export default async function AdsPage({ searchParams }: PageProps): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const advertiser = await requireAdvertiser(session.user.id)
  const filters = parseAdsFilters(await searchParams)
  const [creatives, total, campaignFilter] = await Promise.all([
    loadActiveCreatives(advertiser.id, filters),
    countActiveCreatives(advertiser.id),
    adsCampaignFilter(advertiser.id),
  ])
  const newHref = newAdHref(filters.campaign)
  const toolbar = (
    <ListToolbar
      searchLabel="ads"
      filters={[FORMAT_FILTER, campaignFilter]}
      sort={ADS_SORT}
      csv={adsCsv(creatives)}
    />
  )
  return (
    <div className="flex flex-col gap-3 p-3">
      <ListPageHeader
        title="Creatives"
        shown={creatives.length}
        total={total}
        newHref={newHref}
        newLabel="New creative"
        toolbar={toolbar}
      />
      <AdminReviewLink userId={session.user.id} />
      <ListCard title="Active creatives" note="Only ads in live campaigns">
        {creatives.length === 0 ? (
          <AdsEmpty filtered={filters.filtered} />
        ) : (
          <AdsRows creatives={creatives} />
        )}
      </ListCard>
    </div>
  )
}
