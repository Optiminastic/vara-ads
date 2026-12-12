import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { SspPageHeader } from '@/components/ssp/SspPageHeader'
import { BrandSafetyForm } from '@/components/ssp/brand-safety/BrandSafetyForm'
import { prisma } from '@/lib/prisma'
import { requirePublisher } from '@/lib/publisher'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Brand safety' }

// ssp.varaads.com/dashboard/brand-safety: ads the publisher doesn't want.
export default async function SspBrandSafetyPage(): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/ssp/sign-in')
  const publisher = await requirePublisher(session.user.id)
  const settings = await prisma.publisherBrandSafety.findUnique({
    where: { publisherId: publisher.id },
  })

  return (
    <div className="flex flex-col gap-3 p-3">
      <SspPageHeader
        title="Brand"
        accent="safety"
        subtitle="Choose which ads can show on your sites. Applies to all your sites."
      />
      <BrandSafetyForm
        initial={{
          blockedVerticals: settings?.blockedVerticals ?? [],
          blockedDomains: settings?.blockedDomains ?? [],
        }}
      />
    </div>
  )
}
