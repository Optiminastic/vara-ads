import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { AdGroupForm } from '@/components/ad-groups/components/AdGroupForm'
import { AssetLibraryProvider } from '@/components/assets/AssetLibraryContext'
import { requireAdvertiser } from '@/lib/advertiser'
import { loadAssetLibrary } from '@/lib/assetLibraryData'
import { prisma } from '@/lib/prisma'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'New ad group' }

interface Props {
  searchParams: Promise<{ campaign?: string; audience?: string; resume?: string }>
}

export default async function NewAdGroupPage({ searchParams }: Props): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const advertiser = await requireAdvertiser(session.user.id)
  const { campaign: defaultCampaignId = '', audience, resume } = await searchParams

  const campaigns = await prisma.campaign.findMany({
    where: { advertiserId: advertiser.id },
    select: { id: true, name: true },
    orderBy: { createdAt: 'desc' },
  })
  const audiences = await prisma.audience.findMany({
    where: { advertiserId: advertiser.id },
    select: { id: true, name: true },
    orderBy: { createdAt: 'desc' },
  })
  // Only preselect an audience this advertiser actually owns.
  const audienceId = audiences.some(a => a.id === audience) ? audience : undefined
  const library = await loadAssetLibrary(advertiser.id)

  return (
    <div className="flex flex-col gap-3 p-3">
      <div className="flex items-baseline justify-between border-b border-[rgba(55,50,47,0.12)] pb-2 shadow-[0_1px_0_rgba(255,255,255,0.6)]">
        <h1 className="text-[22px] leading-none font-medium tracking-tight text-[#37322F]">
          <span className="font-instrument-serif text-[26px] font-normal italic">New </span>
          Ad Group
        </h1>
        <p className="text-muted-foreground text-[10px]">Basics → Settings</p>
      </div>
      <AssetLibraryProvider library={library}>
        <AdGroupForm
          campaigns={campaigns}
          audiences={audiences}
          defaultCampaignId={defaultCampaignId}
          {...(audienceId && { audienceId })}
          resume={resume === '1'}
        />
      </AssetLibraryProvider>
    </div>
  )
}
