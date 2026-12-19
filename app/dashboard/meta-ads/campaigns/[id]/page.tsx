import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'

import { PageHeading } from '@/components/dashboard/PageHeading'
import { enumLabel } from '@/components/google-ads/format'
import { MetaAdSetCard } from '@/components/meta-ads/MetaAdSetCard'
import { MetaCampaignFacts } from '@/components/meta-ads/MetaCampaignFacts'
import { MetaCopyCampaignButton } from '@/components/meta-ads/MetaCopyCampaignButton'
import { requireAdvertiser } from '@/lib/advertiser'
import { loadMetaCampaign } from '@/lib/metaAdsData'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Meta Ads campaign' }

interface Props {
  params: Promise<{ id: string }>
}

export default async function MetaCampaignPage({ params }: Props): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const advertiser = await requireAdvertiser(session.user.id)
  const { id } = await params
  const c = await loadMetaCampaign(id, advertiser.id)
  if (!c) notFound()

  return (
    <div className="flex flex-col gap-3 p-3">
      <Link
        href="/dashboard/meta-ads"
        className="text-muted-foreground text-[11px] hover:underline"
      >
        ← Meta Ads campaigns
      </Link>
      <PageHeading
        title={c.name}
        accent="(Meta Ads)"
        subtitle={`${c.accountName} · ${enumLabel(c.objective.replace(/^OUTCOME_/, ''))} · read-only copy`}
        action={<MetaCopyCampaignButton campaign={c} currency={c.currencyCode} />}
      />
      <MetaCampaignFacts campaign={c} />
      {c.adSets.map(s => (
        <MetaAdSetCard key={s.id} adSet={s} currency={c.currencyCode} />
      ))}
    </div>
  )
}
