import type { Targeting } from '@prisma/client'

import { CampaignsIcon } from '@/icons'

import { SectionCard } from './CampaignOverviewParts'
import { DeviceRow, GeoRow } from './TargetingRows'

export interface OverviewAdGroup {
  id: string
  name: string
  audience: { name: string } | null
}

interface Props {
  targeting: Targeting | null
  adGroups: OverviewAdGroup[]
}

function isEmpty(t: Targeting | null): boolean {
  return !t || (t.deviceTypes.length === 0 && t.geos.length === 0)
}

interface AdGroupListProps {
  adGroups: OverviewAdGroup[]
}

function AdGroupList({ adGroups }: AdGroupListProps): React.JSX.Element {
  return (
    <div className="space-y-1 lg:col-span-2">
      <div className="text-muted-foreground text-[10px] tracking-widest uppercase">Ad groups</div>
      {adGroups.map(g => (
        <div key={g.id} className="text-[11px] text-[#37322F]">
          {g.name}
          <span className="text-muted-foreground">
            {g.audience ? ` · audience "${g.audience.name}"` : ' · campaign countries and devices'}
          </span>
        </div>
      ))}
    </div>
  )
}

/** Campaign countries and devices, plus each ad group and the saved audience it uses. */
export function OverviewTargetingCard({ targeting, adGroups }: Props): React.JSX.Element {
  const usesAudience = adGroups.some(g => g.audience !== null)
  if (isEmpty(targeting) && adGroups.length === 0) {
    return (
      <SectionCard icon={CampaignsIcon} title="Targeting summary">
        <p className="text-muted-foreground text-[11px]">No targeting configured yet.</p>
      </SectionCard>
    )
  }
  return (
    <SectionCard icon={CampaignsIcon} title="Targeting summary">
      <div className="grid gap-2.5 lg:grid-cols-2">
        {!(usesAudience && isEmpty(targeting)) && (
          <>
            <DeviceRow label="Devices" devices={targeting?.deviceTypes ?? []} empty="Any" />
            <GeoRow label="Countries" codes={targeting?.geos ?? []} empty="Worldwide" />
          </>
        )}
        {adGroups.length > 0 && <AdGroupList adGroups={adGroups} />}
      </div>
    </SectionCard>
  )
}
