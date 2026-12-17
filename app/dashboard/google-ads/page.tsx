import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { PageHeading } from '@/components/dashboard/PageHeading'
import { ImportedCampaignsTable } from '@/components/google-ads/ImportedCampaignsTable'
import { customerIdLabel, syncedLabel } from '@/components/google-ads/format'
import { SettingsCard } from '@/components/settings/SettingsCard'
import { NavChannelPerformanceIcon } from '@/icons'
import { requireAdvertiser } from '@/lib/advertiser'
import { loadImportedAccounts } from '@/lib/googleAdsData'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Google Ads' }

const MANAGE = '/dashboard/settings/integrations'

function Empty(): React.JSX.Element {
  return (
    <p className="text-muted-foreground rounded-md border border-dashed border-[rgba(55,50,47,0.2)] p-6 text-center text-xs">
      Nothing imported yet.{' '}
      <Link href={MANAGE} className="underline underline-offset-2">
        Connect Google Ads and switch on an account
      </Link>{' '}
      to see its campaigns here.
    </p>
  )
}

export default async function GoogleAdsPage(): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const advertiser = await requireAdvertiser(session.user.id)
  const accounts = await loadImportedAccounts(advertiser.id)

  return (
    <div className="flex flex-col gap-3 p-3">
      <PageHeading
        title="Google Ads"
        accent="campaigns"
        subtitle="Read-only copies of your Google Ads campaigns, with the last 30 days of results in each account's currency. Copy one to run it on Varaads."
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
          title={`${a.name} · ${customerIdLabel(a.customerId)}`}
          icon={
            <NavChannelPerformanceIcon className="text-muted-foreground size-3.5" aria-hidden />
          }
          action={
            <span className="text-muted-foreground text-[11px]">{syncedLabel(a.lastSyncedAt)}</span>
          }
        >
          <ImportedCampaignsTable account={a} />
        </SettingsCard>
      ))}
    </div>
  )
}
