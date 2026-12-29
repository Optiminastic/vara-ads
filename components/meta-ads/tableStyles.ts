export const TH =
  'px-3 py-2 text-left text-[10px] font-medium tracking-wider text-muted-foreground uppercase'
export const TD = 'px-3 py-2 text-xs text-[#37322F]'
export const NUM = `${TD} text-right tabular-nums`

/** Results columns shared by the three tabs: [label, right-aligned]. */
export const STAT_COLUMNS: [string, boolean][] = [
  ['Impr.', true],
  ['Clicks', true],
  ['Spent', true],
  ['Results', true],
]
