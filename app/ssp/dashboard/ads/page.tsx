import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { SspPageHeader } from '@/components/ssp/SspPageHeader'
import { CreateAdUnitSection } from '@/components/ssp/inventory/CreateAdUnitSection'
import { InventoryTable } from '@/components/ssp/inventory/InventoryTable'
import { numberifyMicros } from '@/components/ssp/payouts/types'
import { AdsTabs } from '@/components/ssp/site-ads/AdsTabs'
import { BySiteTab } from '@/components/ssp/site-ads/BySiteTab'
import { prisma } from '@/lib/prisma'
import { requirePublisher } from '@/lib/publisher'
import { getCachedSession } from '@/lib/session'
import { toSiteAdsRow } from '@/lib/siteAds'

export const metadata: Metadata = { title: 'Ads' }

interface PageProps {
  searchParams: Promise<{ tab?: string }>
}

interface ByAdUnitTabProps {
  publisherId: string
}

async function ByAdUnitTab({ publisherId }: ByAdUnitTabProps): Promise<React.JSX.Element> {
  const placements = await prisma.placement.findMany({
    where: { publisherId },
    orderBy: { createdAt: 'desc' },
  })
  return (
    <>
      <CreateAdUnitSection />
      <section aria-labelledby="existing-ad-units" className="mt-3">
        <h2
          id="existing-ad-units"
          className="mb-2.5 text-[15px] font-medium tracking-tight text-[#37322F]"
        >
          Existing ad units
        </h2>
        <InventoryTable placements={placements.map(numberifyMicros)} />
      </section>
    </>
  )
}

// ssp.varaads.com/dashboard/ads: "By site" (auto ads per site) and "By ad unit".
export default async function SspAdsPage({ searchParams }: PageProps): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/ssp/sign-in')
  const publisher = await requirePublisher(session.user.id)
  const tab = (await searchParams).tab === 'units' ? 'units' : 'sites'
  const sites =
    tab === 'sites'
      ? await prisma.publisherSite.findMany({
          where: { publisherId: publisher.id },
          orderBy: { domain: 'asc' },
        })
      : []

  return (
    <div className="flex flex-col gap-3 p-3">
      <SspPageHeader
        title="Ads"
        subtitle="Choose how ads show on your sites: automatically per site, or with your own ad units."
      />
      <AdsTabs active={tab} />
      {tab === 'sites' ? (
        <BySiteTab sites={sites.map(toSiteAdsRow)} />
      ) : (
        <ByAdUnitTab publisherId={publisher.id} />
      )}
    </div>
  )
}
