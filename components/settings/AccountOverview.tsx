import { Card, CardContent } from '@/components/ui/card'
import { CampaignsIcon, GaugeIcon, SpendIcon } from '@/icons'
import { formatInr } from '@/lib/money'

interface Stat {
  label: string
  value: string
  icon: React.ElementType
  tint: string
}

interface Props {
  totalCampaigns: number
  activeCampaigns: number
  spendMicros30d: number
  /** The profile card, rendered by the page so its data isn't passed through here. */
  profile: React.ReactNode
  workspace: React.ReactNode
}

function StatCard({ stat }: { stat: Stat }): React.JSX.Element {
  return (
    <Card className="border-[rgba(55,50,47,0.12)] py-3 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <CardContent className="px-3">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">
            {stat.label}
          </span>
          <div className={`flex h-5 w-5 items-center justify-center rounded-md ${stat.tint}`}>
            <stat.icon className="size-3" />
          </div>
        </div>
        <div className="text-[20px] leading-none font-medium tracking-tight text-[#37322F] tabular-nums">
          {stat.value}
        </div>
      </CardContent>
    </Card>
  )
}

export function AccountOverview(props: Props): React.JSX.Element {
  const stats: Stat[] = [
    {
      label: 'Campaigns',
      value: String(props.totalCampaigns),
      icon: CampaignsIcon,
      tint: 'bg-[#EAF1FF] text-[#1E40AF]',
    },
    {
      label: 'Active',
      value: String(props.activeCampaigns),
      icon: GaugeIcon,
      tint: 'bg-[#E8F5E9] text-[#15803D]',
    },
    {
      label: 'Spend (30d)',
      value: formatInr(props.spendMicros30d, { compact: true }),
      icon: SpendIcon,
      tint: 'bg-[#FFF3E8] text-[#C2410C]',
    },
  ]
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {stats.map(s => (
          <StatCard key={s.label} stat={s} />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-5">
        <div className="lg:col-span-2">{props.profile}</div>
        <div className="lg:col-span-3">{props.workspace}</div>
      </div>
    </div>
  )
}
