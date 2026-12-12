import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'

import { AdUnitCodeScreen } from '@/components/ssp/inventory/AdUnitCodeScreen'
import { prisma } from '@/lib/prisma'
import { requirePublisher } from '@/lib/publisher'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Ad code' }

interface PageProps {
  params: Promise<{ id: string }>
}

// ssp.varaads.com/dashboard/ads/units/:id/code: "Code generator" for one ad unit.
export default async function AdUnitCodePage({ params }: PageProps): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/ssp/sign-in')
  const publisher = await requirePublisher(session.user.id)
  const unit = await prisma.placement.findFirst({
    where: { id: (await params).id, publisherId: publisher.id },
    select: { id: true, name: true, format: true },
  })
  if (!unit) notFound()
  return (
    <AdUnitCodeScreen
      placementId={unit.id}
      name={unit.name}
      inArticle={unit.format === 'IN_ARTICLE'}
    />
  )
}
