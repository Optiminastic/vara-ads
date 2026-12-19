import { SettingsCard } from '@/components/settings/SettingsCard'
import { NavAdGroupsIcon } from '@/icons'
import { type ImportedSettings, parseImportedSettings } from '@/lib/importedSettings'

import { DetailRows } from './DetailRows'

export interface KeptGroup {
  id: string
  name: string
  importedSettings: unknown
}

function kept(groups: KeptGroup[]): { id: string; name: string; s: ImportedSettings }[] {
  return groups.flatMap(g => {
    const s = parseImportedSettings(g.importedSettings)
    return s ? [{ id: g.id, name: g.name, s }] : []
  })
}

function Heading({ children }: { children: React.ReactNode }): React.JSX.Element {
  return (
    <h3 className="mb-2 text-[11px] font-medium tracking-wide text-[#37322F] uppercase">
      {children}
    </h3>
  )
}

/**
 * What each ad group of a copied campaign kept from its source ad set: the
 * settings and the full targeting, for reference. Varaads delivers by the
 * countries and devices above; the rest is shown so nothing is lost.
 */
export function KeptSettingsPanel({ groups }: { groups: KeptGroup[] }): React.JSX.Element | null {
  const list = kept(groups)
  if (list.length === 0) return null
  return (
    <div className="mt-3 flex flex-col gap-3">
      {list.map(({ id, name, s }) => (
        <SettingsCard
          key={id}
          title={`${name} · kept from ${s.platform} Ads`}
          icon={<NavAdGroupsIcon className="text-muted-foreground size-3.5" aria-hidden />}
        >
          <p className="text-muted-foreground mb-3 text-xs">
            Copied exactly from {s.platform} for reference. Varaads delivers this ad group by the
            countries and devices set above.
          </p>
          <div className="flex flex-col gap-4">
            <section>
              <Heading>Ad set settings</Heading>
              <DetailRows rows={s.settings} />
            </section>
            <section>
              <Heading>Audience and placements</Heading>
              <DetailRows rows={s.targeting} />
            </section>
          </div>
        </SettingsCard>
      ))}
    </div>
  )
}

/** Video ads that weren't copied (videos stay on the source platform). */
export function VideoAdsNotice({ groups }: { groups: KeptGroup[] }): React.JSX.Element | null {
  const videos = kept(groups).flatMap(({ s }) =>
    s.videoAds.map(v => ({ ...v, platform: s.platform })),
  )
  if (videos.length === 0) return null
  return (
    <div className="mb-3 rounded-md border border-[rgba(55,50,47,0.12)] bg-[#FBF9F6] p-3 text-xs">
      <p className="font-medium text-[#37322F]">Video ads not copied</p>
      <p className="text-muted-foreground mb-2">
        These ads use a video, which stays on {videos[0]?.platform ?? 'the ad platform'}. Upload the
        video here to run them on Varaads.
      </p>
      <ul className="list-disc space-y-0.5 pl-5 text-[#37322F]">
        {videos.map((v, i) => (
          <li key={`${v.ad}-${i}`}>
            {v.ad}: video “{v.video}”
          </li>
        ))}
      </ul>
    </div>
  )
}
