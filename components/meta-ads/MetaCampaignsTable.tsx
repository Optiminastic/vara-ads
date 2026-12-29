import Link from 'next/link'

import { enumLabel, formatMicros } from '@/components/google-ads/format'

import { MetaCopyCampaignButton } from './MetaCopyCampaignButton'
import { MetaEmptyRows } from './MetaEmptyRows'
import { MetaStatCells } from './MetaStatCells'
import { MetaTableHead } from './MetaTableHead'
import { metaBudgetLabel } from './importedTypes'
import type { MetaReportAccount, MetaReportCampaign } from './reportTypes'
import { STAT_COLUMNS, TD } from './tableStyles'

interface RowProps {
  c: MetaReportCampaign
  currency: string
}

function ActionsCell({ c, currency }: RowProps): React.JSX.Element {
  return (
    <td className={`${TD} text-right`}>
      <div className="flex flex-col items-end gap-1">
        <MetaCopyCampaignButton campaign={c} currency={currency} />
        {c.copiedCampaignId && (
          <Link
            href={`/dashboard/campaigns/${c.copiedCampaignId}`}
            className="text-[11px] underline underline-offset-2"
          >
            View copy
          </Link>
        )}
      </div>
    </td>
  )
}

function CampaignRow({ c, currency }: RowProps): React.JSX.Element {
  return (
    <tr className="border-t border-[rgba(55,50,47,0.08)]">
      <td className={TD}>
        <Link
          href={`/dashboard/meta-ads/campaigns/${c.id}`}
          className="font-medium hover:underline"
        >
          {c.name}
        </Link>
        <p className="text-muted-foreground text-[11px]">
          {enumLabel(c.objective.replace(/^OUTCOME_/, ''))} · {enumLabel(c.status)}
        </p>
      </td>
      <td className={`${TD} tabular-nums`}>
        {metaBudgetLabel(formatMicros(c.budgetMicros, currency), c)}
      </td>
      <MetaStatCells stats={c.stats} currency={currency} />
      <ActionsCell c={c} currency={currency} />
    </tr>
  )
}

const COLUMNS: [string, boolean][] = [['Campaign', false], ['Budget', false], ...STAT_COLUMNS]

/** One imported Meta ad account's campaigns, with results over the chosen days (read-only). */
export function MetaCampaignsTable({ account }: { account: MetaReportAccount }): React.JSX.Element {
  if (account.campaigns.length === 0) return <MetaEmptyRows what="campaigns" />
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px]">
        <caption className="sr-only">Campaigns imported from {account.name}</caption>
        <MetaTableHead columns={COLUMNS} actions />
        <tbody>
          {account.campaigns.map(c => (
            <CampaignRow key={c.id} c={c} currency={account.currencyCode} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
