import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'

import { PageHeading } from '@/components/dashboard/PageHeading'
import { CopyCampaignButton } from '@/components/google-ads/CopyCampaignButton'
import { ImportedAdGroupCard } from '@/components/google-ads/ImportedAdGroupCard'
import { ImportedCampaignFacts } from '@/components/google-ads/ImportedCampaignFacts'
import { enumLabel } from '@/components/google-ads/format'
import { requireAdvertiser } from '@/lib/advertiser'
import { loadImportedCampaign } from '@/lib/googleAdsData'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Google Ads campaign' }

interface Props {
  params: Promise<{ id: string }>
}

export default async function ImportedCampaignPage({ params }: Props): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const advertiser = await requireAdvertiser(session.user.id)
  const { id } = await params
  const c = await loadImportedCampaign(id, advertiser.id)
  if (!c) notFound()

  return (
    <div className="flex flex-col gap-3 p-3">
      <Link
        href="/dashboard/google-ads"
        className="text-muted-foreground text-[11px] hover:underline"
      >
        ← Google Ads campaigns
      </Link>
      <PageHeading
        title={c.name}
        accent="(Google Ads)"
        subtitle={`${c.accountName} · ${enumLabel(c.channelType)} · read-only copy`}
        action={<CopyCampaignButton campaign={c} currency={c.currencyCode} />}
      />
      <ImportedCampaignFacts campaign={c} />
      {c.adGroups.map(g => (
        <ImportedAdGroupCard key={g.id} group={g} />
      ))}
    </div>
  )
}
