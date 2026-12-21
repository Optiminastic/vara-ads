import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { BillingDetailsCard } from '@/components/billing/BillingDetailsCard'
import { DocumentsCard } from '@/components/billing/DocumentsCard'
import { PageHeading } from '@/components/dashboard/PageHeading'
import { SpendByAccount } from '@/components/wallet/SpendByAccount'
import { TransactionsTable } from '@/components/wallet/TransactionsTable'
import { WalletBalanceCard } from '@/components/wallet/WalletBalanceCard'
import { requireAdvertiser } from '@/lib/advertiser'
import { loadBillingProfile, loadSpendByAccount } from '@/lib/billingData'
import { getCachedSession } from '@/lib/session'
import { loadWalletPageData } from '@/lib/wallet'

export const metadata: Metadata = { title: 'Billing' }

const RECENT = 5

export default async function BillingSummaryPage(): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  // Billing is the user's (one wallet for all their accounts); a DSP account is still required.
  const advertiser = await requireAdvertiser(session.user.id)
  const [{ wallet, transactions }, profile, spend] = await Promise.all([
    loadWalletPageData(session.user.id),
    loadBillingProfile(session.user.id),
    loadSpendByAccount(session.user.id),
  ])

  return (
    <div className="flex flex-col gap-3 p-3">
      <PageHeading
        title="Billing"
        accent="summary"
        subtitle="One prepaid INR wallet shared by all your advertising accounts."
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
      <SpendByAccount rows={spend} currentId={advertiser.id} />
      <div className="grid gap-3 lg:grid-cols-2">
        <BillingDetailsCard profile={profile} />
        <DocumentsCard />
      </div>
    </div>
  )
}
