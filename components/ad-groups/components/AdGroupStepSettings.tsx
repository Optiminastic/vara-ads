'use client'

import type { BidStrategy, DeviceType, PricingModel } from '@prisma/client'

import { CountryPicker } from '@/components/CountryPicker'
import { DatePickerField } from '@/components/campaigns/components/DatePickerField'
import { SegmentedField, TextField } from '@/components/campaigns/components/form-fields'
import { Card, CardContent } from '@/components/ui/card'
import type { AdGroupFormState } from '@/hooks/useAdGroupForm'
import { offerableOptions } from '@/lib/conversionTracking'

interface Props {
  state: AdGroupFormState
  update: (patch: Partial<AdGroupFormState>) => void
}

const PRICING_MODELS = offerableOptions([
  { value: 'CPM' as PricingModel, label: 'CPM', desc: 'Pay per 1,000 impressions' },
  { value: 'CPC' as PricingModel, label: 'CPC', desc: 'Pay per click' },
  { value: 'CPA' as PricingModel, label: 'CPA', desc: 'Pay per conversion' },
])

const BID_STRATEGIES = offerableOptions([
  { value: 'MANUAL' as BidStrategy, label: 'Manual', desc: 'Fixed bid you control' },
  { value: 'AUTO' as BidStrategy, label: 'Auto', desc: 'Engine adjusts within budget' },
  {
    value: 'MAX_CONVERSIONS' as BidStrategy,
    label: 'Max conversions',
    desc: 'Maximise conversion volume',
  },
])

const DEVICES: { value: DeviceType; label: string }[] = [
  { value: 'DESKTOP', label: 'Desktop' },
  { value: 'MOBILE', label: 'Mobile' },
]

function toggle<T>(arr: T[], v: T): T[] {
  return arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v]
}

interface PillProps {
  label: string
  active: boolean
  onClick: () => void
}

function Pill({ label, active, onClick }: PillProps): React.JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-7 rounded-full border px-3 text-[11px] font-medium transition-colors ${
        active
          ? 'border-[#37322F] bg-[#37322F] text-[#FAFAF8]'
          : 'border-[rgba(55,50,47,0.16)] bg-white text-[#37322F] hover:border-[rgba(55,50,47,0.3)] hover:bg-[#F0ECE6]'
      }`}
    >
      {label}
    </button>
  )
}

interface SectionProps {
  title: string
  desc?: string
  children: React.ReactNode
}

function Section({ title, desc, children }: SectionProps): React.JSX.Element {
  return (
    <div className="space-y-1.5 border-b border-[rgba(55,50,47,0.07)] pb-3 last:border-0 last:pb-0">
      <div>
        <div className="text-muted-foreground text-[10px] font-semibold tracking-widest uppercase">
          {title}
        </div>
        {desc && <p className="text-muted-foreground/70 mt-0.5 text-[10px]">{desc}</p>}
      </div>
      {children}
    </div>
  )
}

function BiddingSection({ state, update }: Props): React.JSX.Element {
  return (
    <Section title="Bidding" desc="Set your bid and strategy for this ad group.">
      <div className="grid grid-cols-2 gap-3">
        <TextField
          label="Bid"
          value={state.bidInr}
          onChange={v => update({ bidInr: v })}
          type="number"
          min={1}
          step="0.01"
          required
          prefix="₹"
          suffix={state.pricingModel}
          hint="Min ₹1"
        />
        <TextField
          label="Daily cap"
          value={state.dailyCapInr}
          onChange={v => update({ dailyCapInr: v })}
          type="number"
          min={100}
          step="0.01"
          placeholder="Optional"
          prefix="₹"
        />
        <BidStrategyFields state={state} update={update} />
      </div>
    </Section>
  )
}

function BidStrategyFields({ state, update }: Props): React.JSX.Element {
  return (
    <>
      <SegmentedField
        label="Pricing model"
        value={state.pricingModel}
        onChange={v => update({ pricingModel: v as PricingModel })}
        options={PRICING_MODELS}
        span={2}
      />
      <SegmentedField
        label="Bid strategy"
        value={state.bidStrategy}
        onChange={v => update({ bidStrategy: v as BidStrategy })}
        options={BID_STRATEGIES}
        span={2}
      />
    </>
  )
}

function ScheduleSection({ state, update }: Props): React.JSX.Element {
  return (
    <Section title="Schedule" desc="Optional. Inherits campaign dates if left blank.">
      <div className="grid grid-cols-2 gap-3">
        <DatePickerField
          label="Start date"
          value={state.startDate}
          onChange={v => update({ startDate: v })}
          placeholder="Inherit from campaign"
        />
        <DatePickerField
          label="End date"
          value={state.endDate}
          onChange={v => update({ endDate: v })}
          placeholder="Inherit from campaign"
        />
      </div>
    </Section>
  )
}

function GeoDevicesSection({ state, update }: Props): React.JSX.Element {
  return (
    <Section title="Geo + Devices" desc="Pick countries, or leave empty for worldwide.">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <div className="text-muted-foreground mb-1.5 text-[10px] tracking-widest uppercase">
            Countries
          </div>
          <CountryPicker value={state.geos} onChange={geos => update({ geos })} />
        </div>
        <div className="space-y-1">
          <div className="text-muted-foreground mb-1.5 text-[10px] tracking-widest uppercase">
            Devices
          </div>
          <div className="flex gap-2">
            {DEVICES.map(d => (
              <Pill
                key={d.value}
                label={d.label}
                active={state.deviceTypes.includes(d.value)}
                onClick={() => update({ deviceTypes: toggle(state.deviceTypes, d.value) })}
              />
            ))}
          </div>
        </div>
      </div>
    </Section>
  )
}

export function AdGroupStepSettings({ state, update }: Props): React.JSX.Element {
  return (
    <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <CardContent className="space-y-3 p-4">
        <BiddingSection state={state} update={update} />
        <ScheduleSection state={state} update={update} />
        <GeoDevicesSection state={state} update={update} />
      </CardContent>
    </Card>
  )
}
