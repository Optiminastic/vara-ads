import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { PageHeading } from '@/components/dashboard/PageHeading'
import { SecurityOverview } from '@/components/settings/SecurityOverview'
import { AccountDetailsCard } from '@/components/ssp/AccountDetailsCard'
import { requirePublisher } from '@/lib/publisher'
import { loadSecurityData } from '@/lib/securityData'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Account' }

// ssp.varaads.com/dashboard/account: access & security for the publisher app.
export default async function SspAccountPage(): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/ssp/sign-in')
  const publisher = await requirePublisher(session.user.id)
  const data = await loadSecurityData(session.user.id)

  return (
    <div className="flex flex-col gap-3 p-6">
      <PageHeading
        title="Your"
        accent="account"
        subtitle="Your publisher details and how your Varaads login is protected."
      />
      <AccountDetailsCard
        name={session.user.name}
        email={session.user.email}
        siteName={publisher.siteName}
        paymentCountry={publisher.paymentCountry}
        termsAcceptedAt={publisher.termsAcceptedAt}
      />
      <SecurityOverview
        email={session.user.email}
        data={data}
        signOutEverywhereHref="/dashboard/account/sign-out-everywhere"
      />
    </div>
  )
}
