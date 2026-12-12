import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { SspDashboardShell } from '@/components/ssp/SspDashboardShell'
import { requirePublisher } from '@/lib/publisher'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = {
  title: { template: '%s · Varaads SSP', default: 'Varaads SSP · Publisher dashboard' },
  description: 'Varaads SSP: add your site, place ad units and get paid for your ad space.',
}

export default async function SspDashboardLayout({
  children,
}: {
  children: React.ReactNode
}): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/ssp/sign-in')
  const publisher = await requirePublisher(session.user.id)
  // New publishers finish "Let's get you started" before the dashboard opens.
  if (!publisher.onboardedAt) redirect('/onboarding')
  return <SspDashboardShell user={session.user}>{children}</SspDashboardShell>
}
