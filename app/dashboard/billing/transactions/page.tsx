import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { PageHeading } from '@/components/dashboard/PageHeading'
import { TransactionsTable } from '@/components/wallet/TransactionsTable'
import { requireAdvertiser } from '@/lib/advertiser'
import { getCachedSession } from '@/lib/session'
import { loadWalletPageData } from '@/lib/wallet'

export const metadata: Metadata = { title: 'Transactions' }

export default async function TransactionsPage(): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  // Billing is the user's (one wallet for all their accounts); a DSP account is still required.
  await requireAdvertiser(session.user.id)
  const { transactions } = await loadWalletPageData(session.user.id)

  return (
    <div className="flex flex-col gap-3 p-3">
      <PageHeading
        title="Wallet"
        accent="transactions"
        subtitle="Deposits, ad spend and refunds on your INR wallet (latest 25)."
      />
      <TransactionsTable transactions={transactions} />
    </div>
  )
}
