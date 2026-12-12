import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'

import { SitePreviewScreen } from '@/components/ssp/site-ads/SitePreviewScreen'
import { prisma } from '@/lib/prisma'
import { requirePublisher } from '@/lib/publisher'
import { getCachedSession } from '@/lib/session'
import { toSiteAdsRow } from '@/lib/siteAds'

export const metadata: Metadata = { title: 'Site ads' }

interface PageProps {
  params: Promise<{ id: string }>
}

// ssp.varaads.com/dashboard/ads/sites/:id: live preview + site-wide ad formats.
export default async function SiteAdsPreviewPage({
  params,
}: PageProps): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/ssp/sign-in')
  const publisher = await requirePublisher(session.user.id)
  const site = await prisma.publisherSite.findFirst({
    where: { id: (await params).id, publisherId: publisher.id },
  })
  if (!site) notFound()
  return <SitePreviewScreen site={toSiteAdsRow(site)} />
}
