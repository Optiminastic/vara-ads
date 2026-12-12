import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { type AudienceRow, AudiencesTable } from '@/components/audiences/AudiencesTable'
import { AudienceRulesSchema } from '@/components/audiences/types'
import { PageHeading } from '@/components/dashboard/PageHeading'
import { requireAdvertiser } from '@/lib/advertiser'
import { prisma } from '@/lib/prisma'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Audiences' }

export default async function AudiencesPage(): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const advertiser = await requireAdvertiser(session.user.id)

  const audiences = await prisma.audience.findMany({
    where: { advertiserId: advertiser.id },
    orderBy: { createdAt: 'desc' },
    take: 200,
  })
  const rows: AudienceRow[] = audiences.flatMap(a => {
    const rules = AudienceRulesSchema.safeParse(a.rules)
    return rules.success
      ? [{ id: a.id, name: a.name, createdAt: a.createdAt.toISOString(), rules: rules.data }]
      : []
  })

  return (
    <div className="flex flex-col gap-3 p-3">
      <PageHeading
        title="Saved"
        accent="audiences"
        subtitle={`${rows.length} saved ${rows.length === 1 ? 'audience' : 'audiences'} — reusable location, device, language and schedule targeting.`}
        action={
          <Link
            href="/dashboard/audiences/new"
            className="flex h-8 items-center rounded-md bg-[#37322F] px-4 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] hover:bg-[#2A2622]"
          >
            + Create audience
          </Link>
        }
      />
      <AudiencesTable audiences={rows} />
    </div>
  )
}
