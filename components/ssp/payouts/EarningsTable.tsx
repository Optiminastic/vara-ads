import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { InsightsIcon } from '@/icons'
import { formatInr } from '@/lib/money'

import { EARNING_STATUS_LABELS, EARNING_STATUS_TINT, type EarningRow } from './types'

interface Props {
  earnings: EarningRow[]
}

function dateLabel(d: Date): string {
  return new Date(d).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
}

export function EarningsTable({ earnings }: Props): React.JSX.Element {
  return (
    <Card className="gap-0 overflow-hidden border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <div className="flex items-center gap-1.5 border-b border-[rgba(55,50,47,0.12)] bg-[#FFFFFF] px-4 py-2.5">
        <InsightsIcon className="text-muted-foreground size-3" />
        <h3 className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">
          Daily earnings · last 25
        </h3>
      </div>
      {earnings.length === 0 ? (
        <div className="text-muted-foreground px-4 py-8 text-center text-[11px]">
          No earnings yet. Earnings appear once your placements start serving impressions.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-[11px]">
            <thead>
              <tr className="text-muted-foreground border-b border-[rgba(55,50,47,0.08)] text-left text-[9px] tracking-widest uppercase">
                <th className="px-4 py-2 font-medium">Date</th>
                <th className="px-4 py-2 font-medium">Placement</th>
                <th className="px-4 py-2 text-right font-medium">Impr.</th>
                <th className="px-4 py-2 text-right font-medium">Clicks</th>
                <th className="px-4 py-2 text-right font-medium">Gross</th>
                <th className="px-4 py-2 text-right font-medium">Fee</th>
                <th className="px-4 py-2 text-right font-medium">Net</th>
                <th className="px-4 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(55,50,47,0.06)]">
              {earnings.map(e => (
                <tr key={e.id} className="hover:bg-[#F7F5F3]/60">
                  <td className="px-4 py-2 text-[#37322F] tabular-nums">{dateLabel(e.date)}</td>
                  <td className="max-w-[160px] truncate px-4 py-2 text-[#37322F]">
                    <span className="font-mono">{e.placement?.name ?? '—'}</span>
                  </td>
                  <td className="px-4 py-2 text-right text-[#37322F] tabular-nums">
                    {e.impressions.toLocaleString()}
                  </td>
                  <td className="px-4 py-2 text-right text-[#37322F] tabular-nums">
                    {e.clicks.toLocaleString()}
                  </td>
                  <td className="px-4 py-2 text-right text-[#37322F] tabular-nums">
                    {formatInr(e.grossMicros)}
                  </td>
                  <td className="text-muted-foreground px-4 py-2 text-right tabular-nums">
                    − {formatInr(e.feeMicros)}
                  </td>
                  <td className="px-4 py-2 text-right font-medium text-[#15803D] tabular-nums">
                    + {formatInr(e.netMicros)}
                  </td>
                  <td className="px-4 py-2">
                    <Badge
                      variant="outline"
                      className={`h-4 px-1.5 text-[9px] tracking-widest uppercase ${EARNING_STATUS_TINT[e.status]}`}
                    >
                      {EARNING_STATUS_LABELS[e.status]}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}
