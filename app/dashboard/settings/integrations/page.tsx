import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { PageHeading } from '@/components/dashboard/PageHeading'
import { ConnectResultNotice, isConnectResult } from '@/components/google-ads/ConnectResultNotice'
import { GoogleAdsConnectionCard } from '@/components/google-ads/GoogleAdsConnectionCard'
import { MetaAdsConnectionCard } from '@/components/meta-ads/MetaAdsConnectionCard'
import {
  MetaConnectResultNotice,
  isMetaConnectResult,
} from '@/components/meta-ads/MetaConnectResultNotice'
import { requireAdvertiser } from '@/lib/advertiser'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Integrations' }

interface Props {
  searchParams: { googleAds?: string; metaAds?: string }
}

export default async function IntegrationsPage({
  searchParams,
}: Props): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  await requireAdvertiser(session.user.id)
  const result = searchParams.googleAds
  const metaResult = searchParams.metaAds

  return (
    <div className="flex flex-col gap-3 p-3">
      <PageHeading
        title="Ad platform"
        accent="integrations"
        subtitle="Bring in campaigns you already run on other ad platforms."
      />
      {isConnectResult(result) && <ConnectResultNotice result={result} />}
      {isMetaConnectResult(metaResult) && <MetaConnectResultNotice result={metaResult} />}
      <div className="flex max-w-3xl flex-col gap-3">
        <GoogleAdsConnectionCard />
        <MetaAdsConnectionCard />
      </div>
    </div>
  )
}
