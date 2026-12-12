import Link from 'next/link'

import type { CampaignStatus, PricingModel, Vertical } from '@prisma/client'

import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { bidLabel } from '@/lib/campaignLabels'
import { verticalLabel } from '@/lib/campaignOptions'
import { formatCompact, formatInr } from '@/lib/money'

import { StatusBadge } from './StatusBadge'
import { StatusDot } from './StatusDot'

export interface CampaignRow {
  id: string
  name: string
  status: CampaignStatus
  vertical: Vertical
  budgetMicros: number
  bidMicros: number
  pricingModel: PricingModel
  creativesCount: number
  impressions: number
  clicks: number
  spendMicros: number
}

interface Props {
  rows: CampaignRow[]
}

function ctr(impressions: number, clicks: number): string {
  if (impressions <= 0) return '—'
  return `${((clicks / impressions) * 100).toFixed(2)}%`
}

const TH = 'h-7 text-[10px] uppercase tracking-wider text-muted-foreground font-medium'
const THR = `${TH} text-right`
const TD_NUM = 'py-2 text-xs tabular-nums text-right'

const COLUMNS: { label: string; right?: boolean }[] = [
  { label: 'Campaign' },
  { label: 'Vertical' },
  { label: 'Status' },
  { label: 'Budget', right: true },
  { label: 'Bid', right: true },
  { label: 'Impr.', right: true },
  { label: 'Clicks', right: true },
  { label: 'CTR', right: true },
  { label: 'Spend', right: true },
  { label: 'Creatives', right: true },
]

function Dash(): React.JSX.Element {
  return (
    <span className="text-muted-foreground" title="No data yet">
      —
    </span>
  )
}

function CampaignsTableHead(): React.JSX.Element {
  return (
    <TableHeader>
      <TableRow className="h-7 border-b border-[rgba(55,50,47,0.12)] hover:bg-transparent">
        {COLUMNS.map(c => (
          <TableHead key={c.label} className={c.right ? THR : TH}>
            {c.label}
          </TableHead>
        ))}
      </TableRow>
    </TableHeader>
  )
}

interface RowProps {
  c: CampaignRow
}

function CampaignNameCells({ c }: RowProps): React.JSX.Element {
  return (
    <>
      <TableCell className="py-2 text-xs font-medium">
        <Link
          href={`/dashboard/campaigns/${c.id}`}
          className="flex items-center gap-2 text-[#37322F] underline-offset-2 hover:underline"
        >
          <StatusDot status={c.status} />
          <span className="max-w-[220px] truncate">{c.name}</span>
        </Link>
      </TableCell>
      <TableCell className="py-2">
        <Badge
          variant="outline"
          className="h-4 border-[rgba(55,50,47,0.16)] bg-white/60 px-1.5 text-[9px] tracking-wider text-[#37322F] uppercase"
        >
          {verticalLabel(c.vertical)}
        </Badge>
      </TableCell>
      <TableCell className="py-2">
        <StatusBadge status={c.status} />
      </TableCell>
    </>
  )
}

function CampaignTableRow({ c }: RowProps): React.JSX.Element {
  return (
    <TableRow className="h-9 border-b border-[rgba(55,50,47,0.06)] transition-colors hover:bg-[#FAF8F5]">
      <CampaignNameCells c={c} />
      <TableCell className={TD_NUM}>{formatInr(c.budgetMicros)}</TableCell>
      <TableCell className={TD_NUM}>{bidLabel(c.bidMicros, c.pricingModel)}</TableCell>
      <TableCell className={TD_NUM}>
        {c.impressions > 0 ? formatCompact(c.impressions) : <Dash />}
      </TableCell>
      <TableCell className={TD_NUM}>{c.clicks > 0 ? formatCompact(c.clicks) : <Dash />}</TableCell>
      <TableCell className={TD_NUM}>{ctr(c.impressions, c.clicks)}</TableCell>
      <TableCell className={TD_NUM}>
        {c.spendMicros > 0 ? formatInr(c.spendMicros) : <Dash />}
      </TableCell>
      <TableCell className={TD_NUM}>{c.creativesCount}</TableCell>
    </TableRow>
  )
}

interface Totals {
  impressions: number
  clicks: number
  spend: number
  budget: number
}

function sumRows(rows: CampaignRow[]): Totals {
  return rows.reduce(
    (acc, r) => ({
      impressions: acc.impressions + r.impressions,
      clicks: acc.clicks + r.clicks,
      spend: acc.spend + r.spendMicros,
      budget: acc.budget + r.budgetMicros,
    }),
    { impressions: 0, clicks: 0, spend: 0, budget: 0 },
  )
}

function CampaignsTableTotals({ rows }: Props): React.JSX.Element {
  const totals = sumRows(rows)
  return (
    <TableFooter className="bg-[#FAF8F5]">
      <TableRow className="border-t border-[rgba(55,50,47,0.12)] hover:bg-transparent">
        <TableCell
          className="text-muted-foreground py-2 text-[10px] tracking-widest uppercase"
          colSpan={3}
        >
          Total · {rows.length} {rows.length === 1 ? 'campaign' : 'campaigns'}
        </TableCell>
        <TableCell className={TD_NUM}>{formatInr(totals.budget)}</TableCell>
        <TableCell className={TD_NUM}>—</TableCell>
        <TableCell className={TD_NUM}>
          {totals.impressions > 0 ? formatCompact(totals.impressions) : '—'}
        </TableCell>
        <TableCell className={TD_NUM}>
          {totals.clicks > 0 ? formatCompact(totals.clicks) : '—'}
        </TableCell>
        <TableCell className={TD_NUM}>{ctr(totals.impressions, totals.clicks)}</TableCell>
        <TableCell className={TD_NUM}>{totals.spend > 0 ? formatInr(totals.spend) : '—'}</TableCell>
        <TableCell className={TD_NUM}>—</TableCell>
      </TableRow>
    </TableFooter>
  )
}

export function CampaignsTable({ rows }: Props): React.JSX.Element {
  return (
    <Table>
      <CampaignsTableHead />
      <TableBody>
        {rows.map(c => (
          <CampaignTableRow key={c.id} c={c} />
        ))}
      </TableBody>
      {rows.length > 1 && <CampaignsTableTotals rows={rows} />}
    </Table>
  )
}
