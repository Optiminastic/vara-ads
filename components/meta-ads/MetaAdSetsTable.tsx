import Link from 'next/link'

import { enumLabel, formatMicros } from '@/components/google-ads/format'

import { MetaEmptyRows } from './MetaEmptyRows'
import { MetaStatCells } from './MetaStatCells'
import { MetaTableHead } from './MetaTableHead'
import type { MetaReportAccount, MetaReportAdSet } from './reportTypes'
import { STAT_COLUMNS, TD } from './tableStyles'

interface RowProps {
  s: MetaReportAdSet
  currency: string
}

function budget(s: MetaReportAdSet, currency: string): string {
  if (s.budgetMicros === null) return 'Campaign budget'
  return `${formatMicros(s.budgetMicros, currency)}${s.budgetIsTotal ? ' total' : '/day'}`
}

function AdSetRow({ s, currency }: RowProps): React.JSX.Element {
  return (
    <tr className="border-t border-[rgba(55,50,47,0.08)]">
      <td className={TD}>
        <p className="font-medium">{s.name}</p>
        <p className="text-muted-foreground text-[11px]">
          {enumLabel(s.status)}
          {s.optimizationGoal && ` · ${enumLabel(s.optimizationGoal)}`}
        </p>
      </td>
      <td className={TD}>
        <Link href={`/dashboard/meta-ads/campaigns/${s.campaignId}`} className="hover:underline">
          {s.campaignName}
        </Link>
      </td>
      <td className={`${TD} tabular-nums`}>{budget(s, currency)}</td>
      <MetaStatCells stats={s.stats} currency={currency} />
    </tr>
  )
}

const COLUMNS: [string, boolean][] = [
  ['Ad set', false],
  ['Campaign', false],
  ['Budget', false],
  ...STAT_COLUMNS,
]

/** One imported Meta ad account's ad sets, with results over the chosen days (read-only). */
export function MetaAdSetsTable({ account }: { account: MetaReportAccount }): React.JSX.Element {
  if (account.adSets.length === 0) return <MetaEmptyRows what="ad sets" />
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px]">
        <caption className="sr-only">Ad sets imported from {account.name}</caption>
        <MetaTableHead columns={COLUMNS} />
        <tbody>
          {account.adSets.map(s => (
            <AdSetRow key={s.id} s={s} currency={account.currencyCode} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
