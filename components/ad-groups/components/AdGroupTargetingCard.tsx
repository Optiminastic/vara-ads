import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import type { AdGroupDetail } from '@/lib/adGroupDetail'

interface AdGroupTargetingCardProps {
  adGroup: AdGroupDetail
}

export function AdGroupTargetingCard({ adGroup }: AdGroupTargetingCardProps): React.JSX.Element {
  const t = adGroup.targeting
  return (
    <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <div className="border-b border-[rgba(55,50,47,0.12)] px-3.5 py-2">
        <h3 className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">
          Targeting
        </h3>
      </div>
      <CardContent className="space-y-3 p-3.5">
        <ChipRow
          label="Audience"
          items={adGroup.audience ? [adGroup.audience.name] : []}
          empty="None (everyone)"
        />
        <ChipRow label="Geos" items={t?.geos ?? []} empty="Worldwide" />
        <ChipRow
          label="Devices"
          items={(t?.deviceTypes ?? []).map(d => d.toLowerCase())}
          empty="All devices"
          capitalize
        />
      </CardContent>
    </Card>
  )
}

interface ChipRowProps {
  label: string
  items: string[]
  empty: string
  capitalize?: boolean
}

function ChipRow({ label, items, empty, capitalize }: ChipRowProps): React.JSX.Element {
  return (
    <div>
      <div className="text-muted-foreground mb-1 text-[10px] tracking-widest uppercase">
        {label}
      </div>
      {items.length === 0 ? (
        <span className="text-muted-foreground text-[11px] italic">{empty}</span>
      ) : (
        <div className="flex flex-wrap gap-1">
          {items.map(it => (
            <Badge
              key={it}
              variant="outline"
              className={`h-4 border-[rgba(55,50,47,0.16)] bg-white/60 px-1.5 text-[9px] ${capitalize ? 'capitalize' : 'uppercase'}`}
            >
              {it}
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}
