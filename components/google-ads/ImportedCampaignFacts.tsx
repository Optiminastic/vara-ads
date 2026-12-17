import Link from 'next/link'

import { formatCompact } from '@/lib/money'

import { enumLabel, formatMicros } from './format'
import type { ImportedCampaignDetail } from './importedTypes'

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

function locationsLabel(c: ImportedCampaignDetail): string {
  const on = c.locations.filter(l => !l.negative).map(l => l.name.replaceAll(',', ', '))
  const off = c.locations.filter(l => l.negative).map(l => l.name.replaceAll(',', ', '))
  const base = on.length ? on.join('; ') : 'All locations'
  return off.length ? `${base} (excluding ${off.join('; ')})` : base
}

/** Settings and 30-day results of an imported campaign. */
export function ImportedCampaignFacts({
  campaign: c,
}: {
  campaign: ImportedCampaignDetail
}): React.JSX.Element {
  const cur = c.currencyCode
  const budget =
    formatMicros(c.budgetMicros, cur) + (c.budgetPeriod === 'CUSTOM_PERIOD' ? ' total' : ' per day')
  return (
    <dl className="grid grid-cols-2 gap-3 rounded-md border border-[rgba(55,50,47,0.12)] bg-white p-4 sm:grid-cols-4">
      <Fact label="Status">{enumLabel(c.status)}</Fact>
      <Fact label="Bidding">{enumLabel(c.biddingStrategyType)}</Fact>
      <Fact label="Budget">{budget}</Fact>
      <Fact label="Dates">
        {c.startDate ?? '—'} → {c.endDate ?? 'no end'}
      </Fact>
      <Fact label="Locations">{locationsLabel(c)}</Fact>
      <Fact label="Devices switched off">
        {c.excludedDevices.length ? c.excludedDevices.map(enumLabel).join(', ') : 'None'}
      </Fact>
      <Fact label="Last 30 days">
        {formatCompact(c.impressions)} impr. · {formatCompact(c.clicks)} clicks ·{' '}
        {formatMicros(c.costMicros, cur)} · {c.conversions.toFixed(1)} conv.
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
