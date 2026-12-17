import { SettingsCard } from '@/components/settings/SettingsCard'
import { NavAdGroupsIcon } from '@/icons'

import { ImportedAdCard } from './ImportedAdCard'
import { enumLabel } from './format'
import type { ImportedAdGroup } from './importedTypes'

/** One imported ad group and its ads (read-only). */
export function ImportedAdGroupCard({ group }: { group: ImportedAdGroup }): React.JSX.Element {
  return (
    <SettingsCard
      title={`${group.name} · ${enumLabel(group.status)}`}
      icon={<NavAdGroupsIcon className="text-muted-foreground size-3.5" aria-hidden />}
    >
      {group.ads.length === 0 ? (
        <p className="text-muted-foreground text-xs">No ads in this ad group.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {group.ads.map(ad => (
            <ImportedAdCard key={ad.id} ad={ad} />
          ))}
        </ul>
      )}
    </SettingsCard>
  )
}
