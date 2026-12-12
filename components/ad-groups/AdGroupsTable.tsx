import Link from 'next/link'

import { StatusBadge } from '@/components/campaigns/components/StatusBadge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { AdGroupListRow } from '@/lib/adGroupsList'
import { formatInr } from '@/lib/money'

const HEADS = ['Name', 'Campaign', 'Geos', 'Bid', 'Pricing', 'Daily cap', 'Status']

function Row({ g }: { g: AdGroupListRow }): React.JSX.Element {
  return (
    <TableRow className="h-8">
      <TableCell className="py-1.5 text-xs font-medium">
        <Link href={`/dashboard/ad-groups/${g.id}`} className="hover:underline">
          {g.name}
        </Link>
      </TableCell>
      <TableCell className="py-1.5 text-xs">
        <Link
          href={`/dashboard/campaigns/${g.campaign.id}`}
          className="text-[#37322F] hover:underline"
        >
          {g.campaign.name}
        </Link>
      </TableCell>
      <TableCell className="text-muted-foreground py-1.5 text-xs">
        {g.targeting?.geos.length ? g.targeting.geos.join(', ') : 'All'}
      </TableCell>
      <TableCell className="py-1.5 text-xs tabular-nums">
        {formatInr(Number(g.bidMicros))}
      </TableCell>
      <TableCell className="py-1.5 text-xs">{g.pricingModel}</TableCell>
      <TableCell className="py-1.5 text-xs tabular-nums">
        {g.dailyCapMicros ? formatInr(Number(g.dailyCapMicros)) : '—'}
      </TableCell>
      <TableCell className="py-1.5">
        <StatusBadge status={g.status} />
      </TableCell>
    </TableRow>
  )
}

export function AdGroupsTable({ rows }: { rows: AdGroupListRow[] }): React.JSX.Element {
  return (
    <Table>
      <TableHeader>
        <TableRow className="h-7 hover:bg-transparent">
          {HEADS.map(h => (
            <TableHead key={h} className="h-7 text-[10px] tracking-wider uppercase">
              {h}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(g => (
          <Row key={g.id} g={g} />
        ))}
      </TableBody>
    </Table>
  )
}
