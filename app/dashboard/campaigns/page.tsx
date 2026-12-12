import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { EmptyState } from '@/components/EmptyState'
import { ListCard } from '@/components/ListCard'
import { ListPageHeader } from '@/components/ListPageHeader'
import { ListToolbar } from '@/components/ListToolbar'
import { CampaignsTable } from '@/components/campaigns/components/CampaignsTable'
import { requireAdvertiser } from '@/lib/advertiser'
import {
  CAMPAIGN_FILTERS,
  CAMPAIGN_SORT,
  loadCampaignsList,
  parseCampaignFilters,
} from '@/lib/campaignsList'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Campaigns' }

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>
}

function CampaignsEmpty({ filtered }: { filtered: boolean }): React.JSX.Element {
  return (
    <EmptyState
      noun="campaigns"
      filtered={filtered}
      clearHref="/dashboard/campaigns"
      hint="A campaign sets your budget, schedule and who sees your ads."
      action={{ href: '/dashboard/campaigns/new', label: 'New Campaign' }}
    />
  )
}

export default async function CampaignsListPage({
  searchParams,
}: PageProps): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const advertiser = await requireAdvertiser(session.user.id)
  const filters = parseCampaignFilters(await searchParams)
  const { rows, total, csv } = await loadCampaignsList(advertiser.id, filters)
  const toolbar = (
    <ListToolbar
      searchLabel="campaigns"
      filters={CAMPAIGN_FILTERS}
      sort={CAMPAIGN_SORT}
      csv={csv}
    />
  )
  return (
    <div className="flex flex-col gap-3 p-3">
      <ListPageHeader
        title="Campaigns"
        shown={rows.length}
        total={total}
        newHref="/dashboard/campaigns/new"
        newLabel="New Campaign"
        toolbar={toolbar}
      />
      <ListCard title="All Campaigns" note="Last 30 days">
        {rows.length === 0 ? (
          <CampaignsEmpty filtered={filters.filtered} />
        ) : (
          <CampaignsTable rows={rows} />
        )}
      </ListCard>
    </div>
  )
}
