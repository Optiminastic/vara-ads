import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { PageHeading } from '@/components/dashboard/PageHeading'
import { SecurityOverview } from '@/components/settings/SecurityOverview'
import { requireAdvertiser } from '@/lib/advertiser'
import { loadSecurityData } from '@/lib/securityData'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Access & security' }

export default async function AccessSecurityPage(): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  await requireAdvertiser(session.user.id)
  const data = await loadSecurityData(session.user.id)

  return (
    <div className="flex flex-col gap-3 p-3">
      <PageHeading
        title="Access &"
        accent="security"
        subtitle="How your Varaads login is protected."
      />
      <SecurityOverview
        email={session.user.email}
        data={data}
        signOutEverywhereHref="/dashboard/settings/security/sign-out-everywhere"
      />
    </div>
  )
}
