import { enumLabel } from '@/components/google-ads/format'
import { SettingsCard } from '@/components/settings/SettingsCard'
import { NavAdGroupsIcon } from '@/icons'

import { MetaAdCard } from './MetaAdCard'
import type { MetaImportedAdSet } from './importedTypes'

/** One imported ad set and its ads (read-only). */
export function MetaAdSetCard({ adSet }: { adSet: MetaImportedAdSet }): React.JSX.Element {
  const goal = adSet.optimizationGoal
    ? ` · optimises for ${enumLabel(adSet.optimizationGoal).toLowerCase()}`
    : ''
  return (
    <SettingsCard
      title={`${adSet.name} · ${enumLabel(adSet.status)}${goal}`}
      icon={<NavAdGroupsIcon className="text-muted-foreground size-3.5" aria-hidden />}
    >
      {adSet.ads.length === 0 ? (
        <p className="text-muted-foreground text-xs">No ads in this ad set.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {adSet.ads.map(ad => (
            <MetaAdCard key={ad.id} ad={ad} />
          ))}
        </ul>
      )}
    </SettingsCard>
  )
}
