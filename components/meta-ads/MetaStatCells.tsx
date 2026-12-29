import { formatMicros } from '@/components/google-ads/format'
import { formatCompact } from '@/lib/money'

import type { MetaStats } from './reportTypes'
import { NUM } from './tableStyles'

interface Props {
  /** null: daily results not imported yet. */
  stats: MetaStats | null
  currency: string
}

/** Impressions, clicks, spend and results over the chosen days. */
export function MetaStatCells({ stats, currency }: Props): React.JSX.Element {
  if (!stats) {
    return (
      <>
        {[0, 1, 2, 3].map(i => (
          <td key={i} className={`${NUM} text-muted-foreground`}>
            —
          </td>
        ))}
      </>
    )
  }
  return (
    <>
      <td className={NUM}>{formatCompact(stats.impressions)}</td>
      <td className={NUM}>{formatCompact(stats.clicks)}</td>
      <td className={NUM}>{formatMicros(stats.costMicros, currency)}</td>
      <td className={NUM}>{stats.conversions.toFixed(1)}</td>
    </>
  )
}
