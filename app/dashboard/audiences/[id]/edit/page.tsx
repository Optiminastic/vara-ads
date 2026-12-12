import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'

import { AudienceForm } from '@/components/audiences/AudienceForm'
import { AudienceRulesSchema } from '@/components/audiences/types'
import { PageHeading } from '@/components/dashboard/PageHeading'
import { requireAdvertiser } from '@/lib/advertiser'
import { prisma } from '@/lib/prisma'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Edit audience' }

interface EditAudiencePageProps {
  params: Promise<{ id: string }>
}

export default async function EditAudiencePage({
  params,
}: EditAudiencePageProps): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const advertiser = await requireAdvertiser(session.user.id)
  const { id } = await params

  const audience = await prisma.audience.findFirst({ where: { id, advertiserId: advertiser.id } })
  const rules = audience ? AudienceRulesSchema.safeParse(audience.rules) : null
  if (!audience || !rules?.success) notFound()

  return (
    <div className="flex flex-col gap-4 p-3">
      <PageHeading
        title="Edit"
        accent="audience"
        subtitle={`Change who “${audience.name}” targets. Anything left empty means no restriction.`}
      />
      <AudienceForm audience={{ id: audience.id, name: audience.name, rules: rules.data }} />
    </div>
  )
}
