import Link from 'next/link'

import { enumLabel, formatMicros } from '@/components/google-ads/format'
import { formatCompact } from '@/lib/money'

import { type MetaCampaignDetail, metaBudgetLabel } from './importedTypes'

function Fact({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <div>
      <dt className="text-muted-foreground text-[10px] tracking-wider uppercase">{label}</dt>
      <dd className="text-xs text-[#37322F]">{children}</dd>
    </div>
  )
}

function locationsLabel(c: MetaCampaignDetail): string {
  const on = c.locations.filter(l => !l.negative).map(l => l.name.replaceAll(',', ', '))
  const off = c.locations.filter(l => l.negative).map(l => l.name.replaceAll(',', ', '))
  const base = on.length ? on.join('; ') : 'All locations'
  return off.length ? `${base} (excluding ${off.join('; ')})` : base
}

/** Settings and 30-day results of an imported Meta campaign. */
export function MetaCampaignFacts({
  campaign: c,
}: {
  campaign: MetaCampaignDetail
}): React.JSX.Element {
  const cur = c.currencyCode
  return (
    <dl className="grid grid-cols-2 gap-3 rounded-md border border-[rgba(55,50,47,0.12)] bg-white p-4 sm:grid-cols-4">
      <Fact label="Status">{enumLabel(c.status)}</Fact>
      <Fact label="Objective">{enumLabel(c.objective.replace(/^OUTCOME_/, ''))}</Fact>
      <Fact label="Budget">{metaBudgetLabel(formatMicros(c.budgetMicros, cur), c)}</Fact>
      <Fact label="Dates">
        {c.startDate ?? '—'} → {c.endDate ?? 'no end'}
      </Fact>
      <Fact label="Locations">{locationsLabel(c)}</Fact>
      <Fact label="Devices left out">
        {c.excludedDevices.length ? c.excludedDevices.map(enumLabel).join(', ') : 'None'}
      </Fact>
      <Fact label="Kept for reference only">
        {c.unsupportedTargeting.length ? c.unsupportedTargeting.join(', ') : 'Nothing'}
      </Fact>
      <Fact label="Last 30 days">
        {formatCompact(c.impressions)} impr. · {formatCompact(c.clicks)} clicks ·{' '}
        {formatMicros(c.costMicros, cur)} · {c.conversions.toFixed(1)} results
      </Fact>
      <Fact label="Varaads copy">
        {c.copiedCampaignId ? (
          <Link
            href={`/dashboard/campaigns/${c.copiedCampaignId}`}
            className="underline underline-offset-2"
          >
            View draft
          </Link>
        ) : (
          'Not copied yet'
        )}
      </Fact>
    </dl>
  )
}
