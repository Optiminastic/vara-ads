import { getCachedSession } from '@/lib/session'
import { requirePublisher } from '@/lib/publisher'
import { redirect } from 'next/navigation'
import SspDashboardShell from '@/components/ssp/SspDashboardShell'

export default async function SspDashboardLayout({
  children,
}: {
  children: React.ReactNode
}): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/ssp/sign-in')
  await requirePublisher(session.user.id)
  return <SspDashboardShell user={session.user}>{children}</SspDashboardShell>
}
