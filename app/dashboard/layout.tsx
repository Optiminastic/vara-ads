import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { QueryProvider } from '@/components/query-provider'
import { requireAdvertiser } from '@/lib/advertiser'
import { getCachedSession } from '@/lib/session'
import { getOrCreateWallet } from '@/lib/wallet'

import DashboardShell from './dashboard-shell'

export const metadata: Metadata = {
  title: { template: '%s · Varaads DSP', default: 'Varaads DSP · Advertiser dashboard' },
  description: 'Varaads DSP: plan, launch and track ad campaigns, paid from a prepaid INR wallet.',
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const advertiser = await requireAdvertiser(session.user.id)
  const wallet = await getOrCreateWallet(advertiser.id)
  return (
    <QueryProvider>
      <DashboardShell
        user={session.user}
        advertiser={advertiser}
        walletBalanceMicros={Number(wallet.balanceMicros)}
      >
        {children}
      </DashboardShell>
    </QueryProvider>
  )
}
