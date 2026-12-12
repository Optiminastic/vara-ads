'use client'

import type { DeviceType } from '@prisma/client'

import { CountryPicker } from '@/components/CountryPicker'
import { Card, CardContent } from '@/components/ui/card'
import type { WizardState } from '@/hooks/useCampaignWizard'
import { useSavedAudiences } from '@/hooks/useSavedAudiences'
import {
  AudiencesIcon,
  FileBanIcon,
  HardDriveIcon,
  HourglassStartIcon,
  MonitorIcon,
  NavAudiencesItemIcon,
  PhoneIcon,
} from '@/icons'

import { FrequencyWindowField } from './FrequencyWindowField'
import { WizardAdGroupSection } from './WizardAdGroupSection'
import { useFieldError } from './WizardErrorsContext'
import { TextField } from './form-fields'

interface Props {
  state: WizardState
  update: (patch: Partial<WizardState>) => void
}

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
  icon?: React.ReactNode
}

function Pill({ label, active, onClick, icon }: PillProps): React.JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-7 items-center gap-1.5 rounded-full border px-3 text-[11px] font-medium transition-colors ${
        active
          ? 'border-[#37322F] bg-[#37322F] text-[#FAFAF8]'
          : 'border-[rgba(55,50,47,0.16)] bg-white text-[#37322F] hover:border-[rgba(55,50,47,0.3)] hover:bg-[#F0ECE6]'
      }`}
    >
      {icon}
      {label}
    </button>
  )
}

interface SectionProps {
  icon: React.ElementType
  tint: string
  title: string
  children: React.ReactNode
}

function Section({ icon: Icon, tint, title, children }: SectionProps): React.JSX.Element {
  return (
    <div className="space-y-1.5 border-b border-[rgba(55,50,47,0.07)] pb-3 last:border-0 last:pb-0">
      <div className="flex items-center gap-1.5">
        <span className={`flex size-4 items-center justify-center rounded-md ${tint}`}>
          <Icon className="size-2.5" />
        </span>
        <div className="text-muted-foreground text-[10px] font-semibold tracking-widest uppercase">
          {title}
        </div>
      </div>
      {children}
    </div>
  )
}

function DevicePills({ state, update }: Props): React.JSX.Element {
  return (
    <>
      <div className="flex gap-2">
        {DEVICES.map(d => {
          const Icon = d.value === 'DESKTOP' ? MonitorIcon : PhoneIcon
          const active = state.deviceTypes.includes(d.value)
          return (
            <Pill
              key={d.value}
              label={d.label}
              active={active}
              onClick={() => update({ deviceTypes: toggle(state.deviceTypes, d.value) })}
              icon={<Icon className="size-3.5" />}
            />
          )
        })}
      </div>
      {state.deviceTypes.length === 0 && (
        <p className="text-muted-foreground/60 mt-1 text-[10px] italic">All devices targeted</p>
      )}
    </>
  )
}

function FrequencyFields({ state, update }: Props): React.JSX.Element {
  const capError = useFieldError('freqCap')
  return (
    <div className="grid grid-cols-2 gap-3">
      <TextField
        label="Max impressions"
        value={state.freqCap}
        onChange={v => update({ freqCap: v })}
        type="number"
        min={1}
        placeholder="e.g. 5"
        suffix="impr."
        hint="Per user"
        error={capError}
      />
      <FrequencyWindowField
        value={state.freqHours}
        onChange={freqHours => update({ freqHours })}
        enabled={state.freqCap !== ''}
      />
    </div>
  )
}

interface PlacesProps extends Props {
  audienceChosen: boolean
}

/** Countries and devices, unless a saved audience already sets them. */
function PlacesSections({ state, update, audienceChosen }: PlacesProps): React.JSX.Element {
  if (audienceChosen) {
    return (
      <p className="text-muted-foreground border-b border-[rgba(55,50,47,0.07)] pb-3 text-[11px]">
        Countries, devices and the other rules come from the saved audience above.
      </p>
    )
  }
  return (
    <>
      <Section icon={AudiencesIcon} tint="bg-[#FFE8F0] text-[#BE185D]" title="Countries">
        <CountryPicker value={state.geos} onChange={geos => update({ geos })} />
      </Section>
      <Section icon={HardDriveIcon} tint="bg-[#E3F2EF] text-[#0F766E]" title="Devices">
        <DevicePills state={state} update={update} />
      </Section>
    </>
  )
}

export function WizardStepTargeting({ state, update }: Props): React.JSX.Element {
  const audiences = useSavedAudiences()
  return (
    <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <CardContent className="space-y-3 p-4">
        <Section icon={NavAudiencesItemIcon} tint="bg-[#EAF1FF] text-[#1E40AF]" title="Ad group">
          <WizardAdGroupSection state={state} update={update} audiences={audiences} />
        </Section>
        <PlacesSections state={state} update={update} audienceChosen={state.audienceId !== ''} />

        <Section icon={HourglassStartIcon} tint="bg-[#FFF3E8] text-[#C2410C]" title="Frequency cap">
          <FrequencyFields state={state} update={update} />
        </Section>

        <Section icon={FileBanIcon} tint="bg-[#FFE8E8] text-[#B91C1C]" title="Brand safety">
          <TextField
            label=""
            value={state.brandSafety}
            onChange={v => update({ brandSafety: v })}
            placeholder="scam, gambling, adult, violence"
            hint="Comma-separated keywords"
            span={2}
          />
        </Section>
      </CardContent>
    </Card>
  )
}
