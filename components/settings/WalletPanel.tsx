import { WalletBalanceCard } from "@/components/wallet/WalletBalanceCard"
import { TransactionsTable } from "@/components/wallet/TransactionsTable"
import type { WalletSummary, WalletTxRow } from "@/components/wallet/types"

interface Props {
  wallet: WalletSummary
  transactions: WalletTxRow[]
}

export function WalletPanel({ wallet, transactions }: Props): React.JSX.Element {
  return (
    <div className="flex flex-col gap-3">
      <WalletBalanceCard wallet={wallet} />
      <TransactionsTable transactions={transactions} />
    </div>
  )
}
