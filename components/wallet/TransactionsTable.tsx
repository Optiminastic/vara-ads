import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { CircleCheckIcon, CircleXmarkIcon, HourglassStartIcon, NavTransactionsIcon } from '@/icons'
import { formatInr } from '@/lib/money'

import type { WalletTxRow } from './types'

interface Props {
  transactions: WalletTxRow[]
}

function formatAmount(micros: number, type: WalletTxRow['type']): string {
  const sign = type === 'DEPOSIT' || type === 'REFUND' ? '+' : '−'
  return `${sign}${formatInr(Math.abs(micros))}`
}

function amountColor(type: WalletTxRow['type']): string {
  if (type === 'DEPOSIT' || type === 'REFUND') return 'text-[#15803D]'
  return 'text-[#37322F]'
}

function dateLabel(d: string): string {
  return new Date(d).toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const TYPE_LABEL: Record<WalletTxRow['type'], string> = {
  DEPOSIT: 'Deposit',
  AD_SPEND: 'Ad spend',
  REFUND: 'Refund',
  WITHDRAWAL: 'Withdrawal',
}

const TYPE_TINT: Record<WalletTxRow['type'], string> = {
  DEPOSIT: 'bg-[#E8F5E9] text-[#15803D] border-[rgba(21,128,61,0.2)]',
  AD_SPEND: 'bg-[#EAF1FF] text-[#1E40AF] border-[rgba(30,64,175,0.2)]',
  REFUND: 'bg-[#F3E8FF] text-[#6B21A8] border-[rgba(107,33,168,0.2)]',
  WITHDRAWAL: 'bg-[#FFF3E8] text-[#C2410C] border-[rgba(194,65,12,0.2)]',
}

interface TransactionRowProps {
  tx: WalletTxRow
}

function TransactionRow({ tx }: TransactionRowProps): React.JSX.Element {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-2.5 transition-colors hover:bg-[#F7F5F3]/60">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Badge
          variant="outline"
          className={`h-5 shrink-0 px-2 text-[9px] tracking-widest uppercase ${TYPE_TINT[tx.type]}`}
        >
          {TYPE_LABEL[tx.type]}
        </Badge>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[12px] font-medium text-[#37322F]">{tx.description}</div>
          <div className="text-muted-foreground mt-0.5 flex items-center gap-1.5 truncate text-[10px]">
            <span>{tx.source}</span>
            <span>·</span>
            <span>{dateLabel(tx.occurredAt)}</span>
            {tx.reference && (
              <>
                <span>·</span>
                <span className="font-mono">{tx.reference}</span>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <StatusIcon status={tx.status} />
        <div className={`text-[13px] font-medium tabular-nums ${amountColor(tx.type)}`}>
          {formatAmount(tx.amountMicros, tx.type)}
        </div>
      </div>
    </div>
  )
}

export function TransactionsTable({ transactions }: Props): React.JSX.Element {
  return (
    <Card className="gap-0 overflow-hidden border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <div className="flex items-center gap-1.5 border-b border-[rgba(55,50,47,0.12)] bg-[#FFFFFF] px-4 py-2.5">
        <NavTransactionsIcon className="text-muted-foreground size-3" />
        <h3 className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">
          Recent transactions
        </h3>
      </div>
      <div className="divide-y divide-[rgba(55,50,47,0.08)]">
        {transactions.length === 0 ? (
          <div className="text-muted-foreground px-4 py-8 text-center text-[11px]">
            No transactions yet. Deposits, ad spend and refunds are listed here.
          </div>
        ) : (
          transactions.map(tx => <TransactionRow key={tx.id} tx={tx} />)
        )}
      </div>
    </Card>
  )
}

interface StatusIconProps {
  status: WalletTxRow['status']
}

function StatusIcon({ status }: StatusIconProps): React.JSX.Element {
  if (status === 'COMPLETED') {
    return <CircleCheckIcon className="size-3 text-[#15803D]" />
  }
  if (status === 'PENDING') {
    return <HourglassStartIcon className="size-3 text-[#C2410C]" />
  }
  return <CircleXmarkIcon className="size-3 text-[#B91C1C]" />
}
