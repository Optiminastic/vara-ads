import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { SspPageHeader } from '@/components/ssp/SspPageHeader'
import { AddSiteButton } from '@/components/ssp/sites/AddSiteButton'
import { SitesTable } from '@/components/ssp/sites/SitesTable'
import { toSiteStatus } from '@/components/ssp/sites/types'
import { MonitorIcon } from '@/icons'
import { prisma } from '@/lib/prisma'
import { requirePublisher } from '@/lib/publisher'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Sites' }

// ssp.varaads.com/dashboard/sites: websites the publisher shows ads on.
export default async function SspSitesPage(): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/ssp/sign-in')
  const publisher = await requirePublisher(session.user.id)
  const rows = await prisma.publisherSite.findMany({
    where: { publisherId: publisher.id },
    orderBy: { createdAt: 'desc' },
  })
  const sites = rows.map(s => ({
    id: s.id,
    domain: s.domain,
    url: s.url,
    status: toSiteStatus(s.status),
    createdAt: s.createdAt.toISOString(),
    codeVerified: s.codeVerifiedAt !== null,
  }))

  return (
    <div className="flex flex-col gap-3 p-3">
      <SspPageHeader
        title="Sites"
        subtitle="Websites where you show Varaads ads. Click a site to get its code and verify it."
      >
        <AddSiteButton />
      </SspPageHeader>
      {sites.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-[rgba(55,50,47,0.18)] bg-white/50 py-14 text-center">
          <MonitorIcon className="text-muted-foreground size-5" />
          <p className="text-[13px] font-medium text-[#37322F]">No sites yet</p>
          <p className="text-muted-foreground text-[11px]">
            Add the website where you want to show ads.
          </p>
        </div>
      ) : (
        <SitesTable sites={sites} />
      )}
    </div>
  )
}
