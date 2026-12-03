import Link from "next/link"
import { redirect } from "next/navigation"
import { getCachedSession } from "@/lib/session"
import { requireAdvertiser } from "@/lib/advertiser"
import { loadWalletPageData } from "@/lib/wallet"
import { PageHeading } from "@/components/dashboard/PageHeading"
import { WalletBalanceCard } from "@/components/wallet/WalletBalanceCard"
import { TransactionsTable } from "@/components/wallet/TransactionsTable"

const RECENT = 5

export default async function BillingSummaryPage(): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect("/dsp/sign-in")
  const advertiser = await requireAdvertiser(session.user.id)
  const { wallet, transactions } = await loadWalletPageData(advertiser.id)

  return (
    <div className="flex flex-col gap-3 p-3">
      <PageHeading
        title="Billing"
        accent="summary"
        subtitle="Prepaid INR ad wallet: balance, funds and recent activity."
        action={
          <Link href="/dashboard/billing/transactions" className="text-[11px] font-medium text-[#37322F] underline underline-offset-2">
            All transactions
          </Link>
        }
      />
      <WalletBalanceCard wallet={wallet} />
      <TransactionsTable transactions={transactions.slice(0, RECENT)} />
    </div>
  )
}
