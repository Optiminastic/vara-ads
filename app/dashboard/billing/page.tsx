import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { BillingDetailsCard } from '@/components/billing/BillingDetailsCard'
import { DocumentsCard } from '@/components/billing/DocumentsCard'
import { PageHeading } from '@/components/dashboard/PageHeading'
import { TransactionsTable } from '@/components/wallet/TransactionsTable'
import { WalletBalanceCard } from '@/components/wallet/WalletBalanceCard'
import { requireAdvertiser } from '@/lib/advertiser'
import { loadBillingProfile } from '@/lib/billingData'
import { getCachedSession } from '@/lib/session'
import { loadWalletPageData } from '@/lib/wallet'

export const metadata: Metadata = { title: 'Billing' }

const RECENT = 5

export default async function BillingSummaryPage(): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const advertiser = await requireAdvertiser(session.user.id)
  const [{ wallet, transactions }, profile] = await Promise.all([
    loadWalletPageData(advertiser.id),
    loadBillingProfile(advertiser.id),
  ])

  return (
    <div className="flex flex-col gap-3 p-3">
      <PageHeading
        title="Billing"
        accent="summary"
        subtitle="Prepaid INR ad wallet: balance, funds and recent activity."
        action={
          <Link
            href="/dashboard/billing/transactions"
            className="text-[11px] font-medium text-[#37322F] underline underline-offset-2"
          >
            All transactions
          </Link>
        }
      />
      <WalletBalanceCard wallet={wallet} />
      <TransactionsTable transactions={transactions.slice(0, RECENT)} />
      <div className="grid gap-3 lg:grid-cols-2">
        <BillingDetailsCard profile={profile} />
        <DocumentsCard />
      </div>
    </div>
  )
}
