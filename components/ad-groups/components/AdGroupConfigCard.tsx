import { Card, CardContent } from '@/components/ui/card'
import type { AdGroupDetail } from '@/lib/adGroupDetail'
import { formatInr } from '@/lib/money'

interface AdGroupConfigCardProps {
  adGroup: AdGroupDetail
}

export function AdGroupConfigCard({ adGroup }: AdGroupConfigCardProps): React.JSX.Element {
  return (
    <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <div className="border-b border-[rgba(55,50,47,0.12)] px-3.5 py-2">
        <h3 className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">
          Configuration
        </h3>
      </div>
      <CardContent className="grid grid-cols-2 gap-x-6 gap-y-3 p-3.5">
        <Field label="Bid" value={formatInr(Number(adGroup.bidMicros))} />
        <Field label="Pricing model" value={adGroup.pricingModel} />
        <Field
          label="Bid strategy"
          value={adGroup.bidStrategy.replace(/_/g, ' ').toLowerCase()}
          capitalize
        />
        <Field
          label="Daily cap"
          value={adGroup.dailyCapMicros ? formatInr(Number(adGroup.dailyCapMicros)) : '—'}
        />
        <Field
          label="Start date"
          value={adGroup.startDate ? dateLabel(adGroup.startDate) : 'Inherits campaign'}
        />
        <Field
          label="End date"
          value={adGroup.endDate ? dateLabel(adGroup.endDate) : 'Inherits campaign'}
        />
      </CardContent>
    </Card>
  )
}

interface FieldProps {
  label: string
  value: string
  capitalize?: boolean
}

function Field({ label, value, capitalize }: FieldProps): React.JSX.Element {
  return (
    <div>
      <div className="text-muted-foreground text-[10px] tracking-widest uppercase">{label}</div>
      <div
        className={`mt-1 truncate text-xs font-medium text-[#37322F] ${capitalize ? 'capitalize' : ''}`}
      >
        {value}
      </div>
    </div>
  )
}

function dateLabel(d: Date): string {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
