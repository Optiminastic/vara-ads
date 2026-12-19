import { DeviceBadge } from '@/components/DeviceBadge'
import { GeoBadge } from '@/components/GeoBadge'
import { Card, CardContent } from '@/components/ui/card'
import type { WizardState } from '@/hooks/useCampaignWizard'
import { useSavedAudiences } from '@/hooks/useSavedAudiences'
import { AudiencesIcon, CalendarCheckIcon, SpendIcon } from '@/icons'
import { FORMAT_LABELS } from '@/lib/creatives'
import { parseGeos } from '@/lib/geo/geoList'
import { formatInr, inrToMicros } from '@/lib/money'

import { WizardReviewHero } from './WizardReviewHero'

interface Props {
  state: WizardState
}

function Row({
  label,
  value,
  capitalize,
}: {
  label: string
  value: string
  capitalize?: boolean
}): React.JSX.Element {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-dashed border-[rgba(55,50,47,0.08)] py-1.5 last:border-b-0">
      <span className="text-muted-foreground text-[11px]">{label}</span>
      <span
        className={`text-right text-[12px] font-medium text-[#37322F] tabular-nums ${capitalize ? 'capitalize' : ''}`}
      >
        {value}
      </span>
    </div>
  )
}

function BadgeRow({
  label,
  empty,
  children,
}: {
  label: string
  empty: string
  children: React.ReactNode
}): React.JSX.Element {
  const arr = Array.isArray(children) ? children : [children]
  const hasItems = arr.length > 0 && arr.some(Boolean)
  return (
    <div className="flex items-start justify-between gap-3 border-b border-dashed border-[rgba(55,50,47,0.08)] py-1.5 last:border-b-0">
      <span className="text-muted-foreground shrink-0 pt-0.5 text-[11px]">{label}</span>
      {hasItems ? (
        <div className="flex flex-wrap justify-end gap-1">{children}</div>
      ) : (
        <span className="text-[11px] text-[#37322F]/70 italic">{empty}</span>
      )}
    </div>
  )
}

function Section({
  title,
  icon: Icon,
  tint,
  children,
}: {
  title: string
  icon: React.ElementType
  tint: string
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <div className="space-y-1 rounded-lg border border-[rgba(55,50,47,0.1)] bg-[#FFFFFF] p-3">
      <div className="flex items-center gap-1.5 pb-1.5">
        <span className={`flex size-4 items-center justify-center rounded-md ${tint}`}>
          <Icon className="size-2.5" />
        </span>
        <span className="text-[10px] font-semibold tracking-widest text-[#37322F] uppercase">
          {title}
        </span>
      </div>
      {children}
    </div>
  )
}

interface SectionStateProps {
  state: WizardState
}

function BudgetSection({ state }: SectionStateProps): React.JSX.Element {
  return (
    <Section title="Budget & bidding" icon={SpendIcon} tint="bg-[#FFF3E8] text-[#C2410C]">
      <Row label="Total budget" value={formatInr(inrToMicros(Number(state.budgetInr)))} />
      {state.dailyCapInr && (
        <Row label="Daily cap" value={formatInr(inrToMicros(Number(state.dailyCapInr)))} />
      )}
      <Row
        label={`Bid (${state.pricingModel})`}
        value={formatInr(inrToMicros(Number(state.bidInr)))}
      />
      <Row
        label="Bid strategy"
        value={state.bidStrategy.replace(/_/g, ' ').toLowerCase()}
        capitalize
      />
      <Row label="Pacing" value={state.pacing.toLowerCase()} capitalize />
    </Section>
  )
}

function PlacesRows({ state }: SectionStateProps): React.JSX.Element {
  const audiences = useSavedAudiences()
  if (state.audienceId) {
    const name = audiences.find(a => a.id === state.audienceId)?.name ?? 'Saved audience'
    return <Row label="Audience" value={name} />
  }
  return (
    <>
      <BadgeRow label="Countries" empty="Worldwide">
        {parseGeos(state.geos).map(g => (
          <GeoBadge key={g} code={g} size="md" />
        ))}
      </BadgeRow>
      <BadgeRow label="Devices" empty="All devices">
        {state.deviceTypes.map(d => (
          <DeviceBadge key={d} device={d} size="md" />
        ))}
      </BadgeRow>
    </>
  )
}

function TargetingSection({ state }: SectionStateProps): React.JSX.Element {
  const safetyCount = state.brandSafety
    ? state.brandSafety.split(',').filter(s => s.trim()).length
    : 0

  return (
    <Section title="Ad group & targeting" icon={AudiencesIcon} tint="bg-[#FFE8F0] text-[#BE185D]">
      <Row label="Ad group" value={state.adGroupName} />
      <PlacesRows state={state} />
      <Row
        label="Frequency cap"
        value={state.freqCap ? `${state.freqCap} per user / ${state.freqHours}h` : 'None'}
      />
      <Row
        label="Brand safety"
        value={safetyCount > 0 ? `${safetyCount} keyword${safetyCount > 1 ? 's' : ''}` : 'None'}
      />
    </Section>
  )
}

function ReviewNote(): React.JSX.Element {
  return (
    <p className="text-muted-foreground mt-2 text-[10px]">
      New ads are checked by Varaads before they can serve. You&apos;ll see each ad&apos;s review
      status on the Creatives page.
    </p>
  )
}

function CreativesSection({ state }: SectionStateProps): React.JSX.Element {
  return (
    <Section
      title={`Creatives · ${state.ads.length + state.creativeIds.length}`}
      icon={CalendarCheckIcon}
      tint="bg-[#E3F2EF] text-[#0F766E]"
    >
      {state.creativeIds.length > 0 && (
        <p className="py-1 text-[11px] text-[#37322F]">
          {state.creativeIds.length} existing creative
          {state.creativeIds.length === 1 ? '' : 's'} reused
        </p>
      )}
      {state.ads.length === 0 ? (
        <p className="text-muted-foreground py-1 text-[11px] italic">
          {state.creativeIds.length > 0
            ? 'No new ads.'
            : 'No ads yet. Add creatives from the campaign page after saving.'}
        </p>
      ) : (
        <div className="space-y-0">
          {state.ads.map(ad => (
            <div
              key={ad.id}
              className="flex items-center justify-between gap-2 border-b border-dashed border-[rgba(55,50,47,0.08)] py-1.5 last:border-b-0"
            >
              <span className="truncate text-[12px] font-medium text-[#37322F]">{ad.name}</span>
              <span className="text-muted-foreground shrink-0 text-[10px] tracking-widest uppercase">
                {FORMAT_LABELS[ad.format]} · {ad.size.replace('x', '×')}
              </span>
            </div>
          ))}
        </div>
      )}
      {state.ads.length > 0 && <ReviewNote />}
    </Section>
  )
}

export function WizardReview({ state }: Props): React.JSX.Element {
  return (
    <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <CardContent className="space-y-3 p-4">
        <WizardReviewHero state={state} />

        <div className="grid gap-3 lg:grid-cols-2">
          <BudgetSection state={state} />

          <TargetingSection state={state} />
        </div>

        <CreativesSection state={state} />
      </CardContent>
    </Card>
  )
}
