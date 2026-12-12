import { redirect } from 'next/navigation'

import { EmptyState } from '@/components/EmptyState'
import { ListCard } from '@/components/ListCard'
import { ListPageHeader } from '@/components/ListPageHeader'
import { ListToolbar } from '@/components/ListToolbar'
import { AdGroupsTable } from '@/components/ad-groups/AdGroupsTable'
import {
  AD_GROUP_FILTERS,
  AD_GROUP_SORT,
  adGroupsCsv,
  loadAdGroupsList,
  parseAdGroupFilters,
} from '@/lib/adGroupsList'
import { requireAdvertiser } from '@/lib/advertiser'
import { getCachedSession } from '@/lib/session'

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>
}

function AdGroupsEmpty({ filtered }: { filtered: boolean }): React.JSX.Element {
  return (
    <EmptyState
      noun="ad groups"
      filtered={filtered}
      clearHref="/dashboard/ad-groups"
      hint="Ad groups split a campaign's budget across different targeting, like regions or devices."
      action={{ href: '/dashboard/ad-groups/new', label: 'New Ad Group' }}
    />
  )
}

export default async function AdGroupsPage({
  searchParams,
}: PageProps): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const advertiser = await requireAdvertiser(session.user.id)
  const filters = parseAdGroupFilters(await searchParams)
  const { rows, total, campaignFilter } = await loadAdGroupsList(advertiser.id, filters)
  const toolbar = (
    <ListToolbar
      searchLabel="ad groups"
      filters={AD_GROUP_FILTERS(campaignFilter)}
      sort={AD_GROUP_SORT}
      csv={adGroupsCsv(rows)}
    />
  )
  return (
    <div className="flex flex-col gap-3 p-3">
      <ListPageHeader
        title="Ad Groups"
        shown={rows.length}
        total={total}
        newHref="/dashboard/ad-groups/new"
        newLabel="New Ad Group"
        toolbar={toolbar}
      />
      <ListCard title="All Ad Groups">
        {rows.length === 0 ? (
          <AdGroupsEmpty filtered={filters.filtered} />
        ) : (
          <AdGroupsTable rows={rows} />
        )}
      </ListCard>
    </div>
  )
}
