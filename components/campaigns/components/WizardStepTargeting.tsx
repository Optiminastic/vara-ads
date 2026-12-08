'use client'

import type { DeviceType } from '@prisma/client'

import { Card, CardContent } from '@/components/ui/card'
import type { WizardState } from '@/hooks/useCampaignWizard'
import {
  AudiencesIcon,
  FileBanIcon,
  HardDriveIcon,
  HourglassStartIcon,
  MonitorIcon,
  PhoneIcon,
} from '@/icons'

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
      />
      <TextField
        label="Per window"
        value={state.freqHours}
        onChange={v => update({ freqHours: v })}
        type="number"
        min={1}
        suffix="hours"
        disabled={!state.freqCap}
        {...(!state.freqCap ? { hint: 'Set impressions first' } : {})}
      />
    </div>
  )
}

export function WizardStepTargeting({ state, update }: Props): React.JSX.Element {
  return (
    <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <CardContent className="space-y-3 p-4">
        <Section icon={AudiencesIcon} tint="bg-[#FFE8F0] text-[#BE185D]" title="Geos">
          <TextField
            label=""
            value={state.geos}
            onChange={v => update({ geos: v })}
            placeholder="US, GB, IN, DE, SG"
            hint="ISO country codes. Leave blank for worldwide."
          />
        </Section>

        <Section icon={HardDriveIcon} tint="bg-[#E3F2EF] text-[#0F766E]" title="Devices">
          <DevicePills state={state} update={update} />
        </Section>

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
