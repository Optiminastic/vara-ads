import { AD_FONTS, AD_FORMAT_LABELS, type AdUnitView, type InArticleStyle } from './types'

const STATUS_LABELS: Record<AdUnitView['status'], string> = {
  LIVE: 'Live',
  PAUSED: 'Paused',
  DRAFT: 'Draft',
}

interface AdUnitDetailsProps {
  unit: AdUnitView
}

interface StyleRowsProps {
  look: InArticleStyle | null
}

interface RowProps {
  label: string
  children: React.ReactNode
}

function Row({ label, children }: RowProps): React.JSX.Element {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="text-muted-foreground text-[12.5px]">{label}</dt>
      <dd className="text-right text-[13px] text-[#37322F]">{children}</dd>
    </div>
  )
}

/** Human-readable dimensions for an ad unit. */
export function adUnitDimensions(unit: AdUnitView): string {
  if (unit.format === 'IN_ARTICLE') return 'Full article width · height fits the ad'
  if (unit.width && unit.height) return `${unit.width} × ${unit.height} px (fixed)`
  return 'Responsive · fits the space on your page'
}

function StyleRows({ look }: StyleRowsProps): React.JSX.Element {
  if (!look) return <Row label="Style">Varaads-optimized</Row>
  const font = AD_FONTS.find(f => f.value === look.font)?.label ?? look.font
  const colours: [string, string][] = [
    ['Title', look.titleColor],
    ['Description', look.descriptionColor],
    ['Background', look.backgroundColor],
  ]
  return (
    <>
      <Row label="Font">{font}</Row>
      {colours.map(([label, hex]) => (
        <Row key={label} label={label}>
          <span className="inline-flex items-center gap-2 font-mono text-[11.5px]">
            {hex.toUpperCase()}
            <span
              className="size-4 rounded border border-[rgba(55,50,47,0.2)]"
              style={{ backgroundColor: hex }}
            />
          </span>
        </Row>
      ))}
    </>
  )
}

/** Read-only settings panel for one ad unit. */
export function AdUnitDetails({ unit }: AdUnitDetailsProps): React.JSX.Element {
  return (
    <div className="px-5 py-4">
      <p className="text-muted-foreground text-[11px]">Ad unit name</p>
      <p className="mt-1 font-mono text-[14px] break-all text-[#37322F]">{unit.name}</p>
      <dl className="mt-4 divide-y divide-[rgba(55,50,47,0.08)] border-t border-[rgba(55,50,47,0.08)]">
        <Row label="Type">{AD_FORMAT_LABELS[unit.format]}</Row>
        <Row label="Status">{STATUS_LABELS[unit.status]}</Row>
        <Row label="Ad size">{adUnitDimensions(unit)}</Row>
        {unit.format === 'IN_ARTICLE' && <StyleRows look={unit.style} />}
      </dl>
      {unit.format === 'BANNER' && !unit.width && (
        <p className="mt-4 rounded-lg bg-[#F4F1EC] px-3 py-2.5 text-[11.5px] leading-relaxed text-[#5F5853]">
          Switch between Square, Horizontal and Vertical to see this unit at common sizes. On your
          site it takes the size of the space you place it in.
        </p>
      )}
    </div>
  )
}
