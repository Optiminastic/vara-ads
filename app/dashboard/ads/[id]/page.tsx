import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'

import type { Prisma } from '@prisma/client'

import { AdActions } from '@/components/ads/components/AdActions'
import { AdPreview } from '@/components/ads/components/AdPreview'
import { CreativeAdGroupPicker } from '@/components/ads/components/CreativeAdGroupPicker'
import { StatusBadge } from '@/components/campaigns/components/StatusBadge'
import { ReviewNotice } from '@/components/creatives/ReviewNotice'
import { ReviewStatusBadge } from '@/components/creatives/ReviewStatusBadge'
import { Card, CardContent } from '@/components/ui/card'
import { ChevronLeftIcon } from '@/icons'
import { requireAdvertiser } from '@/lib/advertiser'
import { prisma } from '@/lib/prisma'
import { safeHref } from '@/lib/safeUrl'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Creative' }

interface Props {
  params: Promise<{ id: string }>
}

const FORMAT_STYLE: Record<string, string> = {
  BANNER: 'bg-[#EAF1FF] text-[#1E40AF]',
  HTML5: 'bg-[#E3F2EF] text-[#0F766E]',
  VIDEO: 'bg-[#FFF7E0] text-[#A16207]',
  NATIVE: 'bg-[#E8F5E9] text-[#15803D]',
}

const CREATIVE_INCLUDE = {
  campaign: {
    select: {
      id: true,
      name: true,
      status: true,
      adGroups: { select: { id: true, name: true }, orderBy: { createdAt: 'asc' } },
    },
  },
} satisfies Prisma.CreativeInclude

type CreativeDetail = Prisma.CreativeGetPayload<{ include: typeof CREATIVE_INCLUDE }>

interface CreativeProps {
  creative: CreativeDetail
}

function AdHeader({ creative }: CreativeProps): React.JSX.Element {
  return (
    <div className="border-b border-[rgba(55,50,47,0.12)] pb-3 shadow-[0_1px_0_rgba(255,255,255,0.6)]">
      <Link
        href="/dashboard/ads"
        className="text-muted-foreground inline-flex items-center gap-1 text-[11px] transition-colors hover:text-[#37322F]"
      >
        <ChevronLeftIcon className="size-3" />
        Creatives
      </Link>
      <div className="mt-1.5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate text-[22px] leading-none font-medium tracking-tight text-[#37322F]">
              {creative.name}
            </h1>
            <span
              className={`inline-flex items-center rounded-full px-1.5 py-px text-[9px] font-medium tracking-wider uppercase ${FORMAT_STYLE[creative.format]}`}
            >
              {creative.format.toLowerCase()}
            </span>
            <ReviewStatusBadge status={creative.reviewStatus} />
          </div>
          <p className="text-muted-foreground mt-1.5 text-[11px]">
            Campaign:{' '}
            <Link
              href={`/dashboard/campaigns/${creative.campaign.id}`}
              className="font-medium text-[#37322F] hover:underline"
            >
              {creative.campaign.name}
            </Link>
            {' · '}
            <StatusBadge status={creative.campaign.status} />
          </p>
        </div>
        <AdActions id={creative.id} />
      </div>
    </div>
  )
}

function AdDetailsCard({ creative }: CreativeProps): React.JSX.Element {
  return (
    <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <div className="border-b border-[rgba(55,50,47,0.12)] px-3.5 py-2">
        <h3 className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">
          Details
        </h3>
      </div>
      <CardContent className="grid grid-cols-2 gap-x-6 gap-y-3 p-3.5">
        <Field label="Format" value={creative.format} />
        <Field label="Dimensions" value={`${creative.width} × ${creative.height} px`} />
        <Field label="Created" value={dateLabel(creative.createdAt)} />
        <UrlField label="Asset URL" url={creative.assetUrl} />
        <UrlField label="Click URL" url={creative.clickUrl} />
        <CreativeAdGroupPicker
          creativeId={creative.id}
          adGroupId={creative.adGroupId}
          adGroups={creative.campaign.adGroups}
        />
      </CardContent>
    </Card>
  )
}

export default async function AdDetailPage({ params }: Props): Promise<React.JSX.Element> {
  const { id } = await params
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const advertiser = await requireAdvertiser(session.user.id)

  const creative = await prisma.creative.findFirst({
    where: { id, campaign: { advertiserId: advertiser.id } },
    include: CREATIVE_INCLUDE,
  })
  if (!creative) notFound()

  return (
    <div className="flex flex-col gap-3 p-3">
      <AdHeader creative={creative} />
      <ReviewNotice creative={creative} />

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="space-y-2">
          <p className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">
            Preview
          </p>
          <AdPreview
            format={creative.format}
            assetUrl={creative.assetUrl}
            name={creative.name}
            width={creative.width}
            height={creative.height}
          />
        </div>

        <AdDetailsCard creative={creative} />
      </div>
    </div>
  )
}

interface UrlFieldProps {
  label: string
  url: string
}

function UrlField({ label, url }: UrlFieldProps): React.JSX.Element {
  const href = safeHref(url)
  const text = url.length > 60 ? `${url.slice(0, 58)}…` : url
  return (
    <div className="col-span-2">
      <div className="text-muted-foreground text-[10px] tracking-widest uppercase">{label}</div>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 block truncate font-mono text-xs font-medium text-[#37322F] hover:underline"
          title={url}
        >
          {text}
        </a>
      ) : (
        // Not a safe https link (e.g. a data: image or an old unsafe value): show it as text only.
        <span
          className="mt-1 block truncate font-mono text-xs font-medium text-[#37322F]"
          title={url}
        >
          {text}
        </span>
      )}
    </div>
  )
}

interface FieldProps {
  label: string
  value: string
}

function Field({ label, value }: FieldProps): React.JSX.Element {
  return (
    <div>
      <div className="text-muted-foreground text-[10px] tracking-widest uppercase">{label}</div>
      <div className="mt-1 truncate text-xs font-medium text-[#37322F]">{value}</div>
    </div>
  )
}

function dateLabel(d: Date): string {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
