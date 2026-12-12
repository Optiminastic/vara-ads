import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'

import type { Campaign } from '@prisma/client'

import { CampaignEditForm } from '@/components/campaigns/components/CampaignEditForm'
import type { EditableCampaign } from '@/components/campaigns/components/CampaignEditForm'
import { CreativeOptionsProvider } from '@/components/creatives/CreativeOptionsContext'
import { ChevronLeftIcon } from '@/icons'
import { requireAdvertiser } from '@/lib/advertiser'
import { loadCreativeOptions, loadLinkedCreativeIds } from '@/lib/creativeOptions'
import { prisma } from '@/lib/prisma'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Edit campaign' }

interface PageProps {
  params: Promise<{ id: string }>
}

// BigInt money columns can't cross into the client component as-is.
function toEditable(c: Campaign): EditableCampaign {
  return {
    id: c.id,
    name: c.name,
    description: c.description,
    vertical: c.vertical,
    status: c.status,
    objective: c.objective,
    pricingModel: c.pricingModel,
    bidStrategy: c.bidStrategy,
    pacing: c.pacing,
    frequencyCapPerUser: c.frequencyCapPerUser,
    frequencyCapHours: c.frequencyCapHours,
    startDate: c.startDate,
    endDate: c.endDate,
    brandSafetyKeywords: c.brandSafetyKeywords,
    budgetMicros: Number(c.budgetMicros),
    bidMicros: Number(c.bidMicros),
    dailyCapMicros: c.dailyCapMicros === null ? null : Number(c.dailyCapMicros),
  }
}

interface EditHeaderProps {
  campaignId: string
  campaignName: string
}

function EditHeader({ campaignId, campaignName }: EditHeaderProps): React.JSX.Element {
  return (
    <div className="border-b border-[rgba(55,50,47,0.12)] pb-3 shadow-[0_1px_0_rgba(255,255,255,0.6)]">
      <Link
        href={`/dashboard/campaigns/${campaignId}`}
        className="text-muted-foreground inline-flex items-center gap-1 text-[11px] transition-colors hover:text-[#37322F]"
      >
        <ChevronLeftIcon className="size-3" />
        {campaignName}
      </Link>
      <div className="mt-1.5">
        <h1 className="text-[22px] leading-none font-medium tracking-tight text-[#37322F]">
          Edit campaign
        </h1>
        <p className="text-muted-foreground mt-1.5 text-[11px]">
          Update basics, budget, schedule, and brand safety. Status changes will reserve or release
          budget against your wallet.
        </p>
      </div>
    </div>
  )
}

export default async function CampaignEditPage({ params }: PageProps): Promise<React.JSX.Element> {
  const { id } = await params
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const advertiser = await requireAdvertiser(session.user.id)

  const campaign = await prisma.campaign.findFirst({
    where: { id, advertiserId: advertiser.id },
  })
  if (!campaign) notFound()
  const [creatives, linkedCreativeIds] = await Promise.all([
    loadCreativeOptions(advertiser.id),
    loadLinkedCreativeIds(campaign.id),
  ])
  const ownCreativeIds = creatives.filter(c => c.campaignId === campaign.id).map(c => c.id)

  return (
    // Centered, narrower column so form fields don't stretch across wide screens.
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-3 px-3 py-3 sm:px-4">
      <EditHeader campaignId={campaign.id} campaignName={campaign.name} />

      <CreativeOptionsProvider creatives={creatives}>
        <CampaignEditForm
          campaign={toEditable(campaign)}
          reservedMicros={Number(campaign.reservedMicros)}
          ownCreativeIds={ownCreativeIds}
          linkedCreativeIds={linkedCreativeIds}
        />
      </CreativeOptionsProvider>
    </div>
  )
}
