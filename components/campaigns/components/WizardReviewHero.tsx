import type { WizardState } from '@/hooks/useCampaignWizard'
import { CalendarCheckIcon, CircleCheckIcon, GaugeIcon, SpendIcon } from '@/icons'
import { objectiveLabel, verticalLabel } from '@/lib/campaignOptions'
import { formatInr, inrToMicros } from '@/lib/money'

interface Props {
  state: WizardState
}

function formatDate(iso: string): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function dayDiff(a: string, b: string): number | null {
  if (!a || !b) return null
  const start = new Date(a).getTime()
  const end = new Date(b).getTime()
  if (Number.isNaN(start) || Number.isNaN(end)) return null
  return Math.max(1, Math.ceil((end - start) / (24 * 60 * 60 * 1000)))
}

interface Tile {
  label: string
  value: string
  sub: string
  icon: React.ElementType
  tint: string
}

function buildTiles(state: WizardState): Tile[] {
  const days = dayDiff(state.startDate, state.endDate)
  const budget = Number(state.budgetInr || 0)
  const dailyImplied = days ? budget / days : null
  return [
    {
      label: 'Total budget',
      value: budget > 0 ? formatInr(inrToMicros(budget)) : '—',
      sub: dailyImplied ? `≈ ${formatInr(inrToMicros(dailyImplied))}/day` : 'Open-ended',
      icon: SpendIcon,
      tint: 'bg-[#FFF3E8] text-[#C2410C]',
    },
    {
      label: 'Bid',
      value: formatInr(inrToMicros(Number(state.bidInr || 0))),
      sub: `${state.pricingModel} · ${state.bidStrategy.replace(/_/g, ' ').toLowerCase()}`,
      icon: GaugeIcon,
      tint: 'bg-[#EAF1FF] text-[#1E40AF]',
    },
    {
      label: 'Schedule',
      value: state.endDate ? `${days} day${days && days > 1 ? 's' : ''}` : 'Open-ended',
      sub: state.endDate
        ? `${formatDate(state.startDate)} → ${formatDate(state.endDate)}`
        : `Starts ${formatDate(state.startDate)}`,
      icon: CalendarCheckIcon,
      tint: 'bg-[#E3F2EF] text-[#0F766E]',
    },
  ]
}

interface TileCardProps {
  t: Tile
}

function TileCard({ t }: TileCardProps): React.JSX.Element {
  const Icon = t.icon
  return (
    <div className="space-y-1 rounded-lg border border-[rgba(55,50,47,0.08)] bg-white p-2.5">
      <div className="flex items-center gap-1.5">
        <span className={`flex size-4 items-center justify-center rounded-md ${t.tint}`}>
          <Icon className="size-2.5" />
        </span>
        <span className="text-muted-foreground text-[9px] font-medium tracking-widest uppercase">
          {t.label}
        </span>
      </div>
      <div className="text-base leading-none font-medium tracking-tight text-[#37322F] tabular-nums">
        {t.value}
      </div>
      <div className="text-muted-foreground truncate text-[10px] tabular-nums">{t.sub}</div>
    </div>
  )
}

export function WizardReviewHero({ state }: Props): React.JSX.Element {
  const isActive = state.status === 'ACTIVE'
  const tiles = buildTiles(state)

  return (
    <div className="space-y-3 rounded-xl border border-[rgba(55,50,47,0.12)] bg-white p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-muted-foreground text-[10px] font-semibold tracking-widest uppercase">
            Review & launch
          </div>
          <h2 className="mt-0.5 text-base font-medium tracking-tight text-[#37322F]">
            {state.name || 'Untitled campaign'}
          </h2>
          <p className="text-muted-foreground mt-0.5 text-[11px]">
            {objectiveLabel(state.objective)} · {verticalLabel(state.vertical)}
          </p>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-widest uppercase ${
            isActive ? 'bg-[#F0F7EE] text-[#15803D]' : 'bg-[#F0ECE6] text-[#37322F]/70'
          }`}
        >
          {isActive ? <CircleCheckIcon className="size-2.5" /> : null}
          {isActive ? 'Going live' : 'Saving as draft'}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {tiles.map(t => (
          <TileCard key={t.label} t={t} />
        ))}
      </div>
    </div>
  )
}
