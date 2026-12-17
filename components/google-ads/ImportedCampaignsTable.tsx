import Link from 'next/link'

import { formatCompact } from '@/lib/money'

import { CopyCampaignButton } from './CopyCampaignButton'
import { enumLabel, formatMicros } from './format'
import type { ImportedAccount, ImportedCampaignRow } from './importedTypes'

const TH =
  'px-3 py-2 text-left text-[10px] font-medium tracking-wider text-muted-foreground uppercase'
const TD = 'px-3 py-2 text-xs text-[#37322F]'

function budgetLabel(c: ImportedCampaignRow, currency: string): string {
  const amount = formatMicros(c.budgetMicros, currency)
  return c.budgetPeriod === 'CUSTOM_PERIOD' ? `${amount} total` : `${amount}/day`
}

function ActionsCell({ c, currency }: RowProps): React.JSX.Element {
  return (
    <td className={`${TD} text-right`}>
      <div className="flex flex-col items-end gap-1">
        <CopyCampaignButton campaign={c} currency={currency} />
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

interface RowProps {
  c: ImportedCampaignRow
  currency: string
}

function CampaignRow({ c, currency }: RowProps): React.JSX.Element {
  const num = `${TD} text-right tabular-nums`
  return (
    <tr className="border-t border-[rgba(55,50,47,0.08)]">
      <td className={TD}>
        <Link
          href={`/dashboard/google-ads/campaigns/${c.id}`}
          className="font-medium hover:underline"
        >
          {c.name}
        </Link>
        <p className="text-muted-foreground text-[11px]">
          {enumLabel(c.channelType)} · {enumLabel(c.status)}
        </p>
      </td>
      <td className={`${TD} tabular-nums`}>{budgetLabel(c, currency)}</td>
      <td className={num}>{formatCompact(c.impressions)}</td>
      <td className={num}>{formatCompact(c.clicks)}</td>
      <td className={num}>{formatMicros(c.costMicros, currency)}</td>
      <td className={num}>{c.conversions.toFixed(1)}</td>
      <ActionsCell c={c} currency={currency} />
    </tr>
  )
}

const COLUMNS: [string, boolean][] = [
  ['Campaign', false],
  ['Budget', false],
  ['Impr.', true],
  ['Clicks', true],
  ['Cost', true],
  ['Conv.', true],
]

function TableHead(): React.JSX.Element {
  return (
    <thead>
      <tr>
        {COLUMNS.map(([label, right]) => (
          <th key={label} scope="col" className={right ? `${TH} text-right` : TH}>
            {label}
          </th>
        ))}
        <th scope="col" className={`${TH} text-right`}>
          <span className="sr-only">Actions</span>
        </th>
      </tr>
    </thead>
  )
}

/** One imported Google Ads account's campaigns, with 30-day results (read-only). */
export function ImportedCampaignsTable({
  account,
}: {
  account: ImportedAccount
}): React.JSX.Element {
  if (account.campaigns.length === 0) {
    return (
      <p className="text-muted-foreground px-3 py-4 text-xs">
        No campaigns imported from this account yet.
      </p>
    )
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px]">
        <caption className="sr-only">Campaigns imported from {account.name}</caption>
        <TableHead />
        <tbody>
          {account.campaigns.map(c => (
            <CampaignRow key={c.id} c={c} currency={account.currencyCode} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
