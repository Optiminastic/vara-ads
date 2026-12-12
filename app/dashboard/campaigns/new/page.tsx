import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { CampaignForm } from '@/components/campaigns/components/CampaignForm'
import { CreativeOptionsProvider } from '@/components/creatives/CreativeOptionsContext'
import { requireAdvertiser } from '@/lib/advertiser'
import { loadCreativeOptions } from '@/lib/creativeOptions'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'New campaign' }

export default async function NewCampaignPage(): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const advertiser = await requireAdvertiser(session.user.id)
  const creatives = await loadCreativeOptions(advertiser.id)
  return (
    <div className="flex w-full flex-col gap-3 p-3 sm:p-4">
      <div className="flex items-baseline justify-between border-b border-[rgba(55,50,47,0.12)] pb-2 shadow-[0_1px_0_rgba(255,255,255,0.6)]">
        <h1 className="text-[22px] leading-none font-medium tracking-tight text-[#37322F]">
          <span className="font-instrument-serif text-[26px] font-normal italic">New </span>
          Campaign
        </h1>
        <p className="text-muted-foreground text-[10px]">5 steps · auto-saves as you go</p>
      </div>
      <CreativeOptionsProvider creatives={creatives}>
        <CampaignForm />
      </CreativeOptionsProvider>
    </div>
  )
}
