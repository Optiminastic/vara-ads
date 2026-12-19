import type { DetailRow } from '@/lib/importedSettings'

interface Props {
  rows: DetailRow[]
  empty?: string
}

/** Label / values pairs from an ad platform (settings or targeting), read-only. */
export function DetailRows({ rows, empty = 'Nothing set.' }: Props): React.JSX.Element {
  if (rows.length === 0) return <p className="text-muted-foreground text-xs">{empty}</p>
  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-2 text-xs sm:grid-cols-[minmax(140px,max-content)_1fr]">
      {rows.map((r, i) => (
        <div key={`${r.label}-${i}`} className="contents">
          <dt className="text-muted-foreground">{r.label}</dt>
          <dd className="text-[#37322F]">{r.values.join(', ')}</dd>
        </div>
      ))}
    </dl>
  )
}
