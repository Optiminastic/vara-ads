import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'

import { AdUnitViewScreen } from '@/components/ssp/inventory/AdUnitViewScreen'
import { InArticleStyleSchema } from '@/components/ssp/inventory/types'
import { prisma } from '@/lib/prisma'
import { requirePublisher } from '@/lib/publisher'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Ad unit' }

interface PageProps {
  params: Promise<{ id: string }>
}

// ssp.varaads.com/dashboard/ads/units/:id: read-only view of one ad unit.
export default async function AdUnitViewPage({ params }: PageProps): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/ssp/sign-in')
  const publisher = await requirePublisher(session.user.id)
  const unit = await prisma.placement.findFirst({
    where: { id: (await params).id, publisherId: publisher.id },
    select: {
      id: true,
      name: true,
      format: true,
      status: true,
      width: true,
      height: true,
      style: true,
    },
  })
  if (!unit) notFound()
  const style = InArticleStyleSchema.safeParse(unit.style)
  return <AdUnitViewScreen unit={{ ...unit, style: style.success ? style.data : null }} />
}
