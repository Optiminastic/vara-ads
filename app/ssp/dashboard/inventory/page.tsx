import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { InventoryHeader } from '@/components/ssp/inventory/InventoryHeader'
import { InventoryTable } from '@/components/ssp/inventory/InventoryTable'
import { toPlacementRow } from '@/components/ssp/inventory/types'
import { Badge } from '@/components/ui/badge'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getOrCreatePublisher } from '@/lib/publisher'

export default async function InventoryPage(): Promise<React.JSX.Element> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect('/ssp/sign-in')

  const publisher = await getOrCreatePublisher(session.user.id, session.user.name)
  const placements = await prisma.placement.findMany({
    where: { publisherId: publisher.id },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="flex flex-col gap-3 p-3">
      <div className="flex items-end justify-between border-b border-[rgba(55,50,47,0.12)] pb-3 shadow-[0_1px_0_rgba(255,255,255,0.6)]">
        <div>
          <h1 className="text-[22px] leading-none font-medium tracking-tight text-[#37322F]">
            Ad{' '}
            <span className="font-instrument-serif text-[26px] font-normal italic">inventory</span>
          </h1>
          <p className="text-muted-foreground mt-1.5 text-[11px]">
            Manage placements on {publisher.siteName}. Each placement gets its own ad tag.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="h-5 border-[rgba(55,50,47,0.16)] bg-white/60 px-2 text-[10px] tracking-widest text-[#37322F] uppercase"
          >
            {placements.length} placement{placements.length === 1 ? '' : 's'}
          </Badge>
          <InventoryHeader />
        </div>
      </div>

      <InventoryTable placements={placements.map(toPlacementRow)} />
    </div>
  )
}
