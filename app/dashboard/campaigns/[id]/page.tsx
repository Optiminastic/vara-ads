import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'

import type { Campaign, Creative, Prisma } from '@prisma/client'

import { DateRangeSelector } from '@/components/DateRangeSelector'
import { CreativeGallery } from '@/components/ads/components/CreativeGallery'
import { CampaignActions } from '@/components/campaigns/components/CampaignActions'
import { CampaignOverview } from '@/components/campaigns/components/CampaignOverview'
import { CampaignTabHeader } from '@/components/campaigns/components/CampaignTabHeader'
import { CampaignTabs } from '@/components/campaigns/components/CampaignTabs'
import { MetricsPanel } from '@/components/campaigns/components/MetricsPanel'
import { StatusBadge } from '@/components/campaigns/components/StatusBadge'
import { TargetingForm } from '@/components/campaigns/components/TargetingForm'
import {
  type KeptGroup,
  KeptSettingsPanel,
  VideoAdsNotice,
} from '@/components/imported/KeptSettingsPanel'
import { Badge } from '@/components/ui/badge'
import { ChevronLeftIcon } from '@/icons'
import { requireAdvertiser } from '@/lib/advertiser'
import { bidLabel } from '@/lib/campaignLabels'
import { objectiveLabel, verticalLabel } from '@/lib/campaignOptions'
import { parseRange, rangeSinceDate } from '@/lib/dateRange'
import { formatInr } from '@/lib/money'
import { prisma } from '@/lib/prisma'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Campaign' }

interface PageProps {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string | undefined>>
}

const CAMPAIGN_INCLUDE = {
  targeting: true,
  creatives: true,
  linkedCreatives: { include: { creative: true } },
  adGroups: {
    select: { id: true, name: true, importedSettings: true, audience: { select: { name: true } } },
    orderBy: { createdAt: 'asc' },
  },
} satisfies Prisma.CampaignInclude

type CampaignWithRelations = Prisma.CampaignGetPayload<{ include: typeof CAMPAIGN_INCLUDE }>

interface CampaignMetrics {
  spendMicros: number
  impressions: number
  clicks: number
  conversions: number
}

interface LoadOptions {
  id: string
  advertiserId: string
  since: Date
}

async function loadCampaignDetail({
  id,
  advertiserId,
  since,
}: LoadOptions): Promise<[CampaignWithRelations | null, CampaignMetrics]> {
  const [campaign, agg] = await Promise.all([
    prisma.campaign.findFirst({
      where: { id, advertiserId },
      include: CAMPAIGN_INCLUDE,
    }),
    prisma.metricDaily.aggregate({
      where: { campaignId: id, date: { gte: since } },
      _sum: {
        spendMicros: true,
        impressions: true,
        clicks: true,
        conversions: true,
      },
    }),
  ])
  const metrics = {
    spendMicros: Number(agg._sum.spendMicros ?? 0),
    impressions: agg._sum.impressions ?? 0,
    clicks: agg._sum.clicks ?? 0,
    conversions: agg._sum.conversions ?? 0,
  }
  return [campaign, metrics]
}

interface CampaignHeaderProps {
  campaign: Campaign
}

function CampaignHeader({ campaign }: CampaignHeaderProps): React.JSX.Element {
  return (
    <div className="border-b border-[rgba(55,50,47,0.12)] pb-3 shadow-[0_1px_0_rgba(255,255,255,0.6)]">
      <Link
        href="/dashboard/campaigns"
        className="text-muted-foreground inline-flex items-center gap-1 text-[11px] transition-colors hover:text-[#37322F]"
      >
        <ChevronLeftIcon className="size-3" />
        Campaigns
      </Link>
      <div className="mt-1.5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate text-[22px] leading-none font-medium tracking-tight text-[#37322F]">
              {campaign.name}
            </h1>
            <StatusBadge status={campaign.status} />
            <Badge
              variant="outline"
              className="h-4 border-[rgba(55,50,47,0.16)] bg-white/60 px-1.5 text-[9px] tracking-widest uppercase"
            >
              {verticalLabel(campaign.vertical)}
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1.5 text-[11px]">
            {formatInr(Number(campaign.budgetMicros))} budget ·{' '}
            {bidLabel(Number(campaign.bidMicros), campaign.pricingModel)} ·{' '}
            <span>{objectiveLabel(campaign.objective)}</span>
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <DateRangeSelector />
          <CampaignActions id={campaign.id} status={campaign.status} />
        </div>
      </div>
    </div>
  )
}

interface CreativesTabProps {
  campaignId: string
  creatives: Creative[]
  groups: KeptGroup[]
}

/** Varaads targeting, plus what a copied campaign kept from Google/Meta. */
function TargetingTab({ campaign }: { campaign: CampaignWithRelations }): React.JSX.Element {
  return (
    <>
      <TargetingForm campaignId={campaign.id} initial={campaign.targeting} />
      <KeptSettingsPanel groups={campaign.adGroups} />
    </>
  )
}

function CreativesTab({ campaignId, creatives, groups }: CreativesTabProps): React.JSX.Element {
  const creativeCount = creatives.length
  return (
    <div className="flex flex-col gap-3">
      <VideoAdsNotice groups={groups} />
      <CampaignTabHeader
        title="Creatives"
        description={
          creativeCount === 0
            ? 'No creatives yet. Upload variants to test placements and CTAs.'
            : `${creativeCount} creative${creativeCount > 1 ? 's' : ''} attached. Upload variants to test placements and CTAs.`
        }
      />
      <CreativeGallery
        creatives={creatives}
        newAdHref={`/dashboard/ads/new?campaign=${campaignId}`}
      />
    </div>
  )
}

interface ReportingTabProps {
  campaignId: string
  rangeDays: number
}

function ReportingTab({ campaignId, rangeDays }: ReportingTabProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-3">
      <CampaignTabHeader
        title="Reporting"
        description={`Daily delivery and conversion attribution for the last ${rangeDays} days. Switch the date range in the header to drill into a different window.`}
      />
      <MetricsPanel campaignId={campaignId} days={rangeDays} />
    </div>
  )
}

export default async function CampaignDetailPage({
  params,
  searchParams,
}: PageProps): Promise<React.JSX.Element> {
  const { id } = await params
  const sp = await searchParams
  const rangeDays = parseRange(sp['range'])
  const since = rangeSinceDate(rangeDays)
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const advertiser = await requireAdvertiser(session.user.id)

  const [campaign, metrics] = await loadCampaignDetail({ id, advertiserId: advertiser.id, since })

  if (!campaign) notFound()
  // Own creatives plus the ones reused from other campaigns.
  const creatives = [...campaign.creatives, ...campaign.linkedCreatives.map(l => l.creative)]

  return (
    <div className="flex flex-col gap-3 p-3">
      <CampaignHeader campaign={campaign} />

      <CampaignTabs
        creativeCount={creatives.length}
        overview={
          <CampaignOverview
            campaign={{ ...campaign, creatives }}
            metrics={metrics}
            rangeDays={rangeDays}
          />
        }
        targeting={<TargetingTab campaign={campaign} />}
        creatives={
          <CreativesTab campaignId={campaign.id} creatives={creatives} groups={campaign.adGroups} />
        }
        reporting={<ReportingTab campaignId={campaign.id} rangeDays={rangeDays} />}
      />
    </div>
  )
}
