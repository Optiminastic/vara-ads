'use client'

import { Button } from '@/components/ui/button'
import {
  ArrowRotateIcon,
  CircleCheckIcon,
  MonitorIcon,
  PhoneIcon,
  TriangleWarningIcon,
} from '@/icons'

import type { PreviewDevice } from './types'

interface PreviewToolbarProps {
  url: string
  codeVerified: boolean
  device: PreviewDevice
  onDevice: (device: PreviewDevice) => void
  onReload: () => void
  onGetCode: () => void
}

const DEVICES: { value: PreviewDevice; label: string; Icon: typeof PhoneIcon }[] = [
  { value: 'mobile', label: 'Mobile', Icon: PhoneIcon },
  { value: 'desktop', label: 'Desktop', Icon: MonitorIcon },
]

interface CodeStatusProps {
  codeVerified: boolean
}

interface DevicePickerProps {
  device: PreviewDevice
  onDevice: (device: PreviewDevice) => void
}

function CodeStatus({ codeVerified }: CodeStatusProps): React.JSX.Element {
  if (codeVerified) {
    return (
      <span className="flex items-center gap-1 text-[11px] text-[#15803D]">
        <CircleCheckIcon className="size-3.5" />
        Code verified
      </span>
    )
  }
  return (
    <span className="flex items-center gap-1 text-[11px] text-[#C2410C]">
      <TriangleWarningIcon className="size-3.5" />
      Code not added
    </span>
  )
}

function DevicePicker({ device, onDevice }: DevicePickerProps): React.JSX.Element {
  return (
    <div
      className="flex overflow-hidden rounded-lg border border-[rgba(55,50,47,0.14)]"
      role="group"
      aria-label="Preview device"
    >
      {DEVICES.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={device === value}
          onClick={() => onDevice(value)}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-[12px] ${device === value ? 'bg-[#37322F] text-white' : 'bg-white text-[#37322F] hover:bg-[#F7F5F3]'}`}
        >
          <Icon className="size-3.5" />
          {label}
        </button>
      ))}
    </div>
  )
}

export function PreviewToolbar(props: PreviewToolbarProps): React.JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-[rgba(55,50,47,0.1)] bg-white px-4 py-2.5">
      <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg bg-[#F4F1EC] px-2 py-1.5">
        <Button
          variant="ghost"
          size="icon"
          onClick={props.onReload}
          aria-label="Reload preview"
          className="h-7 w-7"
        >
          <ArrowRotateIcon className="size-4" />
        </Button>
        <span className="truncate text-[13px] text-[#37322F]">{props.url}</span>
        <span className="ml-auto flex shrink-0 items-center gap-2">
          <CodeStatus codeVerified={props.codeVerified} />
          <Button
            size="sm"
            onClick={props.onGetCode}
            className="h-7 rounded-full bg-[#E8A33D] px-3 text-[11px] text-[#37322F] hover:bg-[#F2C26B]"
          >
            Get code
          </Button>
        </span>
      </div>
      <DevicePicker device={props.device} onDevice={props.onDevice} />
    </div>
  )
}
