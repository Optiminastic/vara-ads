import { enumLabel, formatMicros } from '@/components/google-ads/format'
import { DetailRows } from '@/components/imported/DetailRows'
import { SettingsCard } from '@/components/settings/SettingsCard'
import { NavAdGroupsIcon } from '@/icons'
import type { DetailRow } from '@/lib/importedSettings'

import { MetaAdCard } from './MetaAdCard'
import type { MetaImportedAdSet } from './importedTypes'

/** The ad set's own settings, in the order Meta shows them. */
function settingRows(s: MetaImportedAdSet, currency: string): DetailRow[] {
  const rows: [string, string | null][] = [
    ['Status', enumLabel(s.status)],
    ['Optimisation goal', s.optimizationGoal && enumLabel(s.optimizationGoal)],
    ['Billing event', s.billingEvent && enumLabel(s.billingEvent)],
    ['Bid strategy', s.bidStrategy && enumLabel(s.bidStrategy)],
    [
      'Ad set budget',
      s.budgetMicros === null
        ? null
        : `${formatMicros(s.budgetMicros, currency)} ${s.budgetIsTotal ? 'total' : 'per day'}`,
    ],
    ['Schedule', s.startDate && `${s.startDate} → ${s.endDate ?? 'no end date'}`],
  ]
  return rows.flatMap(([label, value]) => (value ? [{ label, values: [value] }] : []))
}

interface Props {
  adSet: MetaImportedAdSet
  currency: string
}

/** One imported ad set: its settings, full targeting and ads (read-only). */
export function MetaAdSetCard({ adSet, currency }: Props): React.JSX.Element {
  return (
    <SettingsCard
      title={adSet.name}
      icon={<NavAdGroupsIcon className="text-muted-foreground size-3.5" aria-hidden />}
    >
      <div className="flex flex-col gap-4">
        <DetailRows rows={settingRows(adSet, currency)} />
        <section>
          <h3 className="mb-2 text-[11px] font-medium tracking-wide text-[#37322F] uppercase">
            Audience and placements
          </h3>
          <DetailRows rows={adSet.targeting} empty="Import again to see this ad set's targeting." />
        </section>
        {adSet.ads.length === 0 ? (
          <p className="text-muted-foreground text-xs">No ads in this ad set.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {adSet.ads.map(ad => (
              <MetaAdCard key={ad.id} ad={ad} />
            ))}
          </ul>
        )}
      </div>
    </SettingsCard>
  )
}
