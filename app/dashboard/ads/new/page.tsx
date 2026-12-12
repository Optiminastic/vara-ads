import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { AdForm } from '@/components/ads/components/AdForm'
import { requireAdvertiser } from '@/lib/advertiser'
import { prisma } from '@/lib/prisma'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'New creative' }

interface Props {
  searchParams: Promise<{ campaign?: string; adGroup?: string }>
}

export default async function NewAdPage({ searchParams }: Props): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const advertiser = await requireAdvertiser(session.user.id)
  const { campaign: defaultCampaignId = '', adGroup: wantedAdGroup = '' } = await searchParams

  const campaigns = await prisma.campaign.findMany({
    where: { advertiserId: advertiser.id },
    select: {
      id: true,
      name: true,
      adGroups: { select: { id: true, name: true }, orderBy: { createdAt: 'asc' } },
    },
    orderBy: { createdAt: 'desc' },
  })
  // Only preselect an ad group that really belongs to the preselected campaign.
  const defaultAdGroupId =
    campaigns.find(c => c.id === defaultCampaignId)?.adGroups.find(g => g.id === wantedAdGroup)
      ?.id ?? ''

  return (
    <div className="flex flex-col gap-3 p-3">
      <div className="flex items-baseline justify-between border-b border-[rgba(55,50,47,0.12)] pb-2 shadow-[0_1px_0_rgba(255,255,255,0.6)]">
        <h1 className="text-[22px] leading-none font-medium tracking-tight text-[#37322F]">
          <span className="font-instrument-serif text-[26px] font-normal italic">New </span>
          Creative
        </h1>
        <p className="text-muted-foreground text-[10px]">Creative · Preview</p>
      </div>
      <AdForm
        campaigns={campaigns}
        defaultCampaignId={defaultCampaignId}
        defaultAdGroupId={defaultAdGroupId}
      />
    </div>
  )
}
