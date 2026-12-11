'use client'

import type { DeviceType } from '@prisma/client'

import { CountryPicker } from '@/components/CountryPicker'
import { BoxIcon, MonitorIcon, PhoneIcon } from '@/icons'

import { Pill, Section } from './TargetingFormFields'

const DEVICES: DeviceType[] = ['DESKTOP', 'MOBILE']

interface SubLabelProps {
  text: string
  hint?: string
  icon?: React.ElementType
}

export function SubLabel({ text, hint, icon: Icon }: SubLabelProps): React.JSX.Element {
  return (
    <div className="flex items-baseline gap-2">
      {Icon && (
        <span className="text-muted-foreground/70">
          <Icon className="size-3" />
        </span>
      )}
      <span className="text-[10px] font-medium tracking-widest text-[#37322F]/75 uppercase">
        {text}
      </span>
      {hint && <span className="text-muted-foreground/65 text-[10px]">· {hint}</span>}
    </div>
  )
}

interface WhereProps {
  devices: DeviceType[]
  geos: string
  onToggleDevice: (d: DeviceType) => void
  onChangeGeos: (v: string) => void
}

interface DevicePillsProps {
  devices: DeviceType[]
  onToggleDevice: (d: DeviceType) => void
}

function DevicePills({ devices, onToggleDevice }: DevicePillsProps): React.JSX.Element {
  return (
    <div>
      <SubLabel text="Devices" hint={devices.length ? `${devices.length} selected` : 'Any'} />
      <div className="mt-1.5 flex gap-1.5">
        {DEVICES.map(d => {
          const Icon = d === 'DESKTOP' ? MonitorIcon : PhoneIcon
          return (
            <Pill
              key={d}
              label={d.charAt(0) + d.slice(1).toLowerCase()}
              active={devices.includes(d)}
              onClick={() => onToggleDevice(d)}
              icon={<Icon className="size-3.5" />}
            />
          )
        })}
      </div>
    </div>
  )
}

export function TargetingWhere({
  devices,
  geos,
  onToggleDevice,
  onChangeGeos,
}: WhereProps): React.JSX.Element {
  return (
    <Section
      icon={BoxIcon}
      tint="bg-[#EAF1FF] text-[#1E40AF]"
      title="Where"
      description="Countries and device types"
    >
      <div className="grid gap-3 pt-2 sm:grid-cols-2">
        <DevicePills devices={devices} onToggleDevice={onToggleDevice} />
        <div>
          <SubLabel text="Countries" hint="Empty = worldwide" />
          <div className="mt-1.5">
            <CountryPicker value={geos} onChange={onChangeGeos} />
          </div>
        </div>
      </div>
    </Section>
  )
}
