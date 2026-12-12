import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { AudienceForm } from '@/components/audiences/AudienceForm'
import { PageHeading } from '@/components/dashboard/PageHeading'
import { safeReturnTo } from '@/lib/adGroupDraft'
import { requireAdvertiser } from '@/lib/advertiser'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'New audience' }

interface NewAudiencePageProps {
  searchParams: Promise<{ returnTo?: string }>
}

export default async function NewAudiencePage({
  searchParams,
}: NewAudiencePageProps): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  await requireAdvertiser(session.user.id)
  const returnTo = safeReturnTo((await searchParams).returnTo)

  return (
    <div className="flex flex-col gap-4 p-3">
      <PageHeading
        title="Create new"
        accent="audience"
        subtitle="Name it, then choose who should see your ads. Anything left empty means no restriction."
      />
      <AudienceForm {...(returnTo && { returnTo })} />
    </div>
  )
}
