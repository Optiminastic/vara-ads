import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { PageHeading } from '@/components/dashboard/PageHeading'
import { MetaAccountReport } from '@/components/meta-ads/MetaAccountReport'
import { MetaDateFilter } from '@/components/meta-ads/MetaDateFilter'
import { MetaReportTabs } from '@/components/meta-ads/MetaReportTabs'
import {
  type MetaReportAccount,
  type MetaTab,
  parseMetaTab,
} from '@/components/meta-ads/reportTypes'
import { requireAdvertiser } from '@/lib/advertiser'
import { loadMetaReport } from '@/lib/metaAdsReport'
import { parseMetaRange } from '@/lib/metaDateRange'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Meta Ads' }

const MANAGE = '/dashboard/settings/integrations'

interface Props {
  searchParams: Promise<Record<string, string | undefined>>
}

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

function counts(accounts: MetaReportAccount[]): Record<MetaTab, number> {
  const sum = (f: (a: MetaReportAccount) => number): number =>
    accounts.reduce((n, a) => n + f(a), 0)
  return {
    campaigns: sum(a => a.campaigns.length),
    adsets: sum(a => a.adSets.length),
    ads: sum(a => a.ads.length),
  }
}

function queryWithoutTab(params: Record<string, string | undefined>): string {
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) if (k !== 'tab' && v !== undefined) p.set(k, v)
  return p.toString()
}

export default async function MetaAdsPage({ searchParams }: Props): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const advertiser = await requireAdvertiser(session.user.id)
  const params = await searchParams
  const tab = parseMetaTab(params['tab'])
  const accounts = await loadMetaReport(advertiser.id, parseMetaRange(params))

  return (
    <div className="flex flex-col gap-3 p-3">
      <PageHeading
        title="Meta Ads"
        accent="campaigns"
        subtitle="Read-only copies of your Facebook and Instagram campaigns, ad sets and ads, with results for the days you choose in each ad account's currency. Copy a campaign to run it on Varaads."
        action={
          <Link
            href={MANAGE}
            className="text-[11px] font-medium text-[#37322F] underline underline-offset-2"
          >
            Manage connection
          </Link>
        }
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <MetaReportTabs active={tab} counts={counts(accounts)} query={queryWithoutTab(params)} />
        <MetaDateFilter />
      </div>
      {accounts.length === 0 && <Empty />}
      {accounts.map(a => (
        <MetaAccountReport key={a.id} account={a} tab={tab} />
      ))}
    </div>
  )
}
