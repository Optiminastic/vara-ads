import { redirect } from 'next/navigation'

import { SspDashboardShell } from '@/components/ssp/SspDashboardShell'
import { requirePublisher } from '@/lib/publisher'
import { getCachedSession } from '@/lib/session'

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
