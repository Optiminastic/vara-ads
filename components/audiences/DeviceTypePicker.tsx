"use client"

import { Checkbox } from "@/components/ui/checkbox"
import { ConnectedDeviceIcon, MonitorIcon, PhoneIcon, TabletIcon } from "@/icons"
import { DEVICE_TYPES, type DeviceType } from "./types"

const DEVICE_ICONS: Record<DeviceType, React.ElementType> = {
  desktop: MonitorIcon,
  phone: PhoneIcon,
  tablet: TabletIcon,
  connected_device: ConnectedDeviceIcon,
}

interface DeviceTypePickerProps {
  value: DeviceType[]
  onChange: (devices: DeviceType[]) => void
}

/** Device type tiles. None ticked = all devices. */
export function DeviceTypePicker({ value, onChange }: DeviceTypePickerProps): React.JSX.Element {
  const toggle = (d: DeviceType): void =>
    onChange(DEVICE_TYPES.map((o) => o.value).filter((v) => (v === d ? !value.includes(v) : value.includes(v))))

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between">
        <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">Device type</span>
        <span className="text-[10px] text-muted-foreground">
          {value.length === 0 ? "All devices" : `${value.length} selected`}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {DEVICE_TYPES.map((o) => {
          const on = value.includes(o.value)
          const Icon = DEVICE_ICONS[o.value]
          return (
            <label
              key={o.value}
              className={`flex h-10 cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border px-2.5 text-xs font-medium text-[#37322F] transition-colors ${
                on ? "border-[#37322F] bg-[#F7F4F1]" : "border-[rgba(55,50,47,0.15)] bg-white hover:bg-[#F7F4F1]"
              }`}
            >
              <Checkbox checked={on} onCheckedChange={() => toggle(o.value)} />
              <Icon className="size-[18px] shrink-0 text-[#37322F]" aria-hidden />
              {o.label}
            </label>
          )
        })}
      </div>
    </div>
  )
}
