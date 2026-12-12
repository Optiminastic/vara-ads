import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import type { Campaign, Creative, CreativeFormat } from '@prisma/client'

import { AdPreview } from '@/components/ads/components/AdPreview'
import { StatusBadge } from '@/components/campaigns/components/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BoxPlusIcon } from '@/icons'
import { requireAdvertiser } from '@/lib/advertiser'
import { prisma } from '@/lib/prisma'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Creatives' }

interface PageProps {
  searchParams: Promise<{ campaign?: string }>
}

const FORMAT_STYLE: Record<CreativeFormat, string> = {
  BANNER: 'bg-[#EAF1FF] text-[#1E40AF]',
  HTML5: 'bg-[#E3F2EF] text-[#0F766E]',
  VIDEO: 'bg-[#FFF7E0] text-[#A16207]',
  NATIVE: 'bg-[#E8F5E9] text-[#15803D]',
}

type CampaignSummary = Pick<Campaign, 'id' | 'name' | 'status'>

type ActiveCreative = Pick<Creative, 'id' | 'name' | 'format' | 'assetUrl' | 'width' | 'height'> & {
  campaign: CampaignSummary
}

async function loadActiveCreatives(
  advertiserId: string,
  campaignFilter: string | undefined,
): Promise<ActiveCreative[]> {
  // Only creatives that can serve: they belong to, or are reused by, a live
  // campaign. Uploaded media lives in the asset library (/dashboard/assets).
  const live = {
    advertiserId,
    status: 'ACTIVE' as const,
    ...(campaignFilter ? { id: campaignFilter } : {}),
  }
  const found = await prisma.creative.findMany({
    where: { OR: [{ campaign: live }, { campaignLinks: { some: { campaign: live } } }] },
    include: {
      campaign: { select: { id: true, name: true, status: true } },
      campaignLinks: {
        where: { campaign: live },
        select: { campaign: { select: { id: true, name: true, status: true } } },
      },
    },
    orderBy: { createdAt: 'desc' },
  })
  // Show the live campaign the creative runs in (its own, or one reusing it).
  return found.map(cr => {
    const ownLive =
      cr.campaign.status === 'ACTIVE' && (!campaignFilter || cr.campaign.id === campaignFilter)
    return {
      ...cr,
      campaign: ownLive ? cr.campaign : (cr.campaignLinks[0]?.campaign ?? cr.campaign),
    }
  })
}

interface AdsHeaderProps {
  activeCount: number
  filterName: string | null
  newHref: string
}

function AdsHeader({ activeCount, filterName, newHref }: AdsHeaderProps): React.JSX.Element {
  return (
    <div className="flex items-end justify-between border-b border-[rgba(55,50,47,0.12)] pb-3 shadow-[0_1px_0_rgba(255,255,255,0.6)]">
      <div>
        <h1 className="text-[22px] leading-none font-medium tracking-tight text-[#37322F]">
          <span className="font-instrument-serif text-[26px] font-normal italic">Creatives</span>
        </h1>
        <div className="mt-1.5 flex items-center gap-2">
          <p className="text-muted-foreground text-[11px]">{activeCount} active</p>
          {filterName !== null && (
            <>
              <span className="text-muted-foreground text-[11px]">·</span>
              <span className="text-[11px] text-[#37322F]">
                filtered by <span className="font-medium">{filterName}</span>
              </span>
              <Link
                href="/dashboard/ads"
                className="text-muted-foreground text-[11px] underline underline-offset-2 hover:text-[#37322F]"
              >
                clear
              </Link>
            </>
          )}
        </div>
      </div>
      <Button
        asChild
        size="sm"
        className="h-8 gap-1.5 rounded-full bg-[#37322F] px-4 text-xs text-[#FAFAF8] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(55,50,47,0.18)] hover:bg-[#2A2520]"
      >
        <Link href={newHref}>
          <BoxPlusIcon className="size-3" />
          New creative
        </Link>
      </Button>
    </div>
  )
}

interface CreativeRowProps {
  creative: ActiveCreative
}

function RowThumb({ creative: cr }: CreativeRowProps): React.JSX.Element {
  return (
    <Link href={`/dashboard/ads/${cr.id}`} className="group/preview w-24 shrink-0">
      <div className="transition-transform group-hover/preview:scale-[1.02]">
        <AdPreview
          format={cr.format}
          assetUrl={cr.assetUrl}
          name={cr.name}
          width={cr.width}
          height={cr.height}
          compact
        />
      </div>
    </Link>
  )
}

function CreativeRow({ creative: cr }: CreativeRowProps): React.JSX.Element {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5 transition-colors hover:bg-[rgba(55,50,47,0.02)]">
      <RowThumb creative={cr} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/dashboard/ads/${cr.id}`}
            className="truncate text-xs font-medium text-[#37322F] hover:underline"
          >
            {cr.name}
          </Link>
          <span
            className={`inline-flex items-center rounded-full px-1.5 py-px text-[9px] font-medium tracking-wider uppercase ${FORMAT_STYLE[cr.format]}`}
          >
            {cr.format.toLowerCase()}
          </span>
        </div>
        <div className="mt-0.5 flex items-center gap-2">
          <Link
            href={`/dashboard/campaigns/${cr.campaign.id}`}
            className="text-muted-foreground truncate text-[11px] hover:text-[#37322F] hover:underline"
          >
            {cr.campaign.name}
          </Link>
          <span className="text-muted-foreground text-[11px]">·</span>
          <StatusBadge status={cr.campaign.status} />
        </div>
      </div>
      <div className="text-muted-foreground shrink-0 text-[10px] tabular-nums">
        {cr.width}×{cr.height}
      </div>
    </div>
  )
}

interface CreativesCardProps {
  creatives: ActiveCreative[]
}

function CreativesCard({ creatives }: CreativesCardProps): React.JSX.Element {
  return (
    <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <CardHeader className="border-b border-[rgba(55,50,47,0.12)] px-3 py-2">
        <CardTitle className="text-muted-foreground text-[11px] font-medium tracking-widest uppercase">
          Active creatives
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {creatives.length === 0 ? (
          <div className="text-muted-foreground px-3 py-12 text-center text-xs">
            No active creatives. Creatives appear here once their campaign is active.{' '}
            <Link
              href="/dashboard/campaigns"
              className="text-foreground font-medium underline underline-offset-2"
            >
              View campaigns
            </Link>
            .
          </div>
        ) : (
          <div className="divide-y divide-[rgba(55,50,47,0.07)]">
            {creatives.map(cr => (
              <CreativeRow key={cr.id} creative={cr} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default async function AdsPage({ searchParams }: PageProps): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const advertiser = await requireAdvertiser(session.user.id)

  const { campaign: campaignFilter } = await searchParams

  const creatives = await loadActiveCreatives(advertiser.id, campaignFilter)

  const filterCampaign = campaignFilter
    ? await prisma.campaign.findFirst({
        where: { id: campaignFilter, advertiserId: advertiser.id },
        select: { name: true },
      })
    : null

  const newHref = campaignFilter
    ? `/dashboard/ads/new?campaign=${campaignFilter}`
    : '/dashboard/ads/new'

  return (
    <div className="flex flex-col gap-3 p-3">
      <AdsHeader
        activeCount={creatives.length}
        filterName={filterCampaign ? filterCampaign.name : null}
        newHref={newHref}
      />

      <CreativesCard creatives={creatives} />
    </div>
  )
}
