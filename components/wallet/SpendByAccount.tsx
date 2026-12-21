import { Card } from '@/components/ui/card'
import { SpendIcon } from '@/icons'
import type { AccountSpendRow } from '@/lib/billingData'
import { formatInr } from '@/lib/money'

interface Props {
  rows: AccountSpendRow[]
  currentId: string
}

function SpendRow({ row, current }: { row: AccountSpendRow; current: boolean }): React.JSX.Element {
  return (
    <tr className="border-t border-[rgba(55,50,47,0.08)]">
      <td className="max-w-0 truncate px-4 py-2 text-[12px] font-medium text-[#37322F]">
        {row.name}
        {current && (
          <span className="text-muted-foreground ml-1.5 text-[10px]">(this account)</span>
        )}
      </td>
      <td className="px-4 py-2 text-right text-[12px] tabular-nums">{row.activeCampaigns}</td>
      <td className="px-4 py-2 text-right text-[12px] tabular-nums">{formatInr(row.heldMicros)}</td>
      <td className="px-4 py-2 text-right text-[12px] tabular-nums">
        {formatInr(row.spentMicros)}
      </td>
    </tr>
  )
}

/** How the one shared wallet is used by each advertising account. */
export function SpendByAccount({ rows, currentId }: Props): React.JSX.Element {
  return (
    <Card className="gap-0 overflow-hidden border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <div className="flex items-center gap-1.5 border-b border-[rgba(55,50,47,0.12)] bg-[#FFFFFF] px-4 py-2.5">
        <SpendIcon className="text-muted-foreground size-3" />
        <h3 className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">
          Spend by account
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] table-fixed text-[#37322F]">
          <thead>
            <tr className="text-muted-foreground text-[10px] tracking-widest uppercase">
              <th className="w-[40%] px-4 py-2 text-left font-medium">Account</th>
              <th className="px-4 py-2 text-right font-medium">Active campaigns</th>
              <th className="px-4 py-2 text-right font-medium">Held now</th>
              <th className="px-4 py-2 text-right font-medium">Spent</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <SpendRow key={r.advertiserId} row={r} current={r.advertiserId === currentId} />
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
