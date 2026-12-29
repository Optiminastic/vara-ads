import Link from 'next/link'

import { enumLabel } from '@/components/google-ads/format'

import { MetaEmptyRows } from './MetaEmptyRows'
import { MetaStatCells } from './MetaStatCells'
import { MetaTableHead } from './MetaTableHead'
import type { MetaReportAccount, MetaReportAd } from './reportTypes'
import { STAT_COLUMNS, TD } from './tableStyles'

interface RowProps {
  a: MetaReportAd
  currency: string
}

function Thumb({ src }: { src: string | null }): React.JSX.Element {
  if (!src) return <span className="size-9 shrink-0 rounded bg-[rgba(55,50,47,0.08)]" />
  // Meta-hosted still, shown only (never downloaded), like MetaAdMedia.
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      className="size-9 shrink-0 rounded object-cover"
      loading="lazy"
      referrerPolicy="no-referrer"
    />
  )
}

function AdRow({ a, currency }: RowProps): React.JSX.Element {
  return (
    <tr className="border-t border-[rgba(55,50,47,0.08)]">
      <td className={TD}>
        <div className="flex items-center gap-2">
          <Thumb src={a.thumbUrl} />
          <div>
            <p className="font-medium">{a.name}</p>
            <p className="text-muted-foreground text-[11px]">
              {enumLabel(a.kind)} · {enumLabel(a.status)}
            </p>
          </div>
        </div>
      </td>
      <td className={TD}>
        <p>{a.adSetName}</p>
        <Link
          href={`/dashboard/meta-ads/campaigns/${a.campaignId}`}
          className="text-muted-foreground text-[11px] hover:underline"
        >
          {a.campaignName}
        </Link>
      </td>
      <MetaStatCells stats={a.stats} currency={currency} />
    </tr>
  )
}

const COLUMNS: [string, boolean][] = [['Ad', false], ['Ad set · campaign', false], ...STAT_COLUMNS]

/** One imported Meta ad account's ads, with results over the chosen days (read-only). */
export function MetaAdsTable({ account }: { account: MetaReportAccount }): React.JSX.Element {
  if (account.ads.length === 0) return <MetaEmptyRows what="ads" />
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px]">
        <caption className="sr-only">Ads imported from {account.name}</caption>
        <MetaTableHead columns={COLUMNS} />
        <tbody>
          {account.ads.map(a => (
            <AdRow key={a.id} a={a} currency={account.currencyCode} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
