"use client"

import type { DeviceType } from "@prisma/client"
import {
  BoxIcon,
  MonitorIcon,
  PhoneIcon,
} from "@/icons"
import {
  Section,
  Pill,
  FieldInput,
} from "./TargetingFormFields"

const DEVICES: DeviceType[] = ["DESKTOP", "MOBILE"]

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
      <span className="text-[10px] font-medium uppercase tracking-widest text-[#37322F]/75">
        {text}
      </span>
      {hint && <span className="text-[10px] text-muted-foreground/65">· {hint}</span>}
    </div>
  )
}

interface WhereProps {
  devices: DeviceType[]
  geos: string
  onToggleDevice: (d: DeviceType) => void
  onChangeGeos: (v: string) => void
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
      description="Geographies and device types"
    >
      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2 pt-2">
          <div>
            <SubLabel text="Devices" hint={devices.length ? `${devices.length} selected` : "Any"} />
            <div className="mt-1.5 flex gap-1.5">
              {DEVICES.map((d) => {
                const Icon = d === "DESKTOP" ? MonitorIcon : PhoneIcon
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
          <div>
            <SubLabel text="Geos" hint="ISO 2-letter, comma-sep" />
            <div className="mt-1.5">
              <FieldInput label="" value={geos} onChange={onChangeGeos} placeholder="US, IN, GB" />
            </div>
          </div>
        </div>
      </div>
    </Section>
  )
}
