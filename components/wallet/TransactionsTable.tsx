import type { WalletTxStatus, WalletTxType } from "@prisma/client"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  NavTransactionsIcon,
  CircleCheckIcon,
  HourglassStartIcon,
  CircleXmarkIcon,
} from "@/icons"
import { formatInr } from "@/lib/money"
import type { WalletTxRow } from "./types"

interface Props {
  transactions: WalletTxRow[]
}

function formatAmount(micros: number, type: WalletTxType): string {
  const sign = type === "DEPOSIT" || type === "REFUND" ? "+" : "−"
  return `${sign}${formatInr(Math.abs(micros))}`
}

function amountColor(type: WalletTxType): string {
  if (type === "DEPOSIT" || type === "REFUND") return "text-[#15803D]"
  return "text-[#37322F]"
}

function dateLabel(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

const TYPE_LABEL: Record<WalletTxType, string> = {
  DEPOSIT: "Deposit",
  AD_SPEND: "Ad spend",
  REFUND: "Refund",
  WITHDRAWAL: "Withdrawal",
}

const TYPE_TINT: Record<WalletTxType, string> = {
  DEPOSIT: "bg-[#E8F5E9] text-[#15803D] border-[rgba(21,128,61,0.2)]",
  AD_SPEND: "bg-[#EAF1FF] text-[#1E40AF] border-[rgba(30,64,175,0.2)]",
  REFUND: "bg-[#F3E8FF] text-[#6B21A8] border-[rgba(107,33,168,0.2)]",
  WITHDRAWAL: "bg-[#FFF3E8] text-[#C2410C] border-[rgba(194,65,12,0.2)]",
}

export function TransactionsTable({ transactions }: Props): React.JSX.Element {
  return (
    <Card className="py-0 gap-0 overflow-hidden border-[rgba(55,50,47,0.12)] shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <div className="flex items-center gap-1.5 border-b border-[rgba(55,50,47,0.12)] px-4 py-2.5 bg-[#FFFFFF]">
        <NavTransactionsIcon className="size-3 text-muted-foreground" />
        <h3 className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
          Recent transactions
        </h3>
      </div>
      <div className="divide-y divide-[rgba(55,50,47,0.08)]">
        {transactions.length === 0 ? (
          <div className="px-4 py-8 text-center text-[11px] text-muted-foreground">
            No transactions yet. Add funds to get started.
          </div>
        ) : (
          transactions.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-[#F7F5F3]/60 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <Badge
                  variant="outline"
                  className={`h-5 px-2 text-[9px] uppercase tracking-widest shrink-0 ${TYPE_TINT[tx.type]}`}
                >
                  {TYPE_LABEL[tx.type]}
                </Badge>
                <div className="min-w-0 flex-1">
                  <div className="text-[12px] font-medium text-[#37322F] truncate">
                    {tx.description}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-muted-foreground truncate">
                    <span>{tx.source}</span>
                    <span>·</span>
                    <span>{dateLabel(tx.occurredAt)}</span>
                    {tx.reference && (
                      <>
                        <span>·</span>
                        <span className="font-mono" title={tx.reference}>
                          Ref {tx.reference}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <StatusIcon status={tx.status} />
                <div className={`text-[13px] font-medium tabular-nums ${amountColor(tx.type)}`}>
                  {formatAmount(tx.amountMicros, tx.type)}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  )
}

function StatusIcon({ status }: { status: WalletTxStatus }): React.JSX.Element {
  if (status === "COMPLETED") {
    return <CircleCheckIcon className="size-3 text-[#15803D]" />
  }
  if (status === "PENDING") {
    return <HourglassStartIcon className="size-3 text-[#C2410C]" />
  }
  return <CircleXmarkIcon className="size-3 text-[#B91C1C]" />
}
