import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { PageHeading } from '@/components/dashboard/PageHeading'
import { syncedLabel } from '@/components/google-ads/format'
import { MetaCampaignsTable } from '@/components/meta-ads/MetaCampaignsTable'
import { SettingsCard } from '@/components/settings/SettingsCard'
import { NavChannelPerformanceIcon } from '@/icons'
import { requireAdvertiser } from '@/lib/advertiser'
import { loadMetaAccounts } from '@/lib/metaAdsData'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Meta Ads' }

const MANAGE = '/dashboard/settings/integrations'

function Empty(): React.JSX.Element {
  return (
    <p className="text-muted-foreground rounded-md border border-dashed border-[rgba(55,50,47,0.2)] p-6 text-center text-xs">
      Nothing imported yet.{' '}
      <Link href={MANAGE} className="underline underline-offset-2">
        Connect Meta Ads and switch on an ad account
      </Link>{' '}
      to see its campaigns here.
    </p>
  )
}

export default async function MetaAdsPage(): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const advertiser = await requireAdvertiser(session.user.id)
  const accounts = await loadMetaAccounts(advertiser.id)

  return (
    <div className="flex flex-col gap-3 p-3">
      <PageHeading
        title="Meta Ads"
        accent="campaigns"
        subtitle="Read-only copies of your Facebook and Instagram campaigns, with the last 30 days of results in each ad account's currency. Copy one to run it on Varaads."
        action={
          <Link
            href={MANAGE}
            className="text-[11px] font-medium text-[#37322F] underline underline-offset-2"
          >
            Manage connection
          </Link>
        }
      />
      {accounts.length === 0 && <Empty />}
      {accounts.map(a => (
        <SettingsCard
          key={a.id}
          title={`${a.name} · act_${a.accountId}`}
          icon={
            <NavChannelPerformanceIcon className="text-muted-foreground size-3.5" aria-hidden />
          }
          action={
            <span className="text-muted-foreground text-[11px]">{syncedLabel(a.lastSyncedAt)}</span>
          }
        >
          <MetaCampaignsTable account={a} />
        </SettingsCard>
      ))}
    </div>
  )
}
