import type { DeviceType } from "@prisma/client"
import { DeviceBadge } from "@/components/DeviceBadge"
import { GeoBadge } from "@/components/GeoBadge"

interface RowShellProps {
  label: string
  empty: string
  isEmpty: boolean
  children: React.ReactNode
}

function RowShell({ label, empty, isEmpty, children }: RowShellProps): React.JSX.Element {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">{label}</div>
      {isEmpty ? (
        <span className="text-[11px] text-muted-foreground italic">{empty}</span>
      ) : (
        <div className="flex flex-wrap gap-1">{children}</div>
      )}
    </div>
  )
}

export function DeviceRow({ label, devices, empty }: { label: string; devices: DeviceType[]; empty: string }): React.JSX.Element {
  return (
    <RowShell label={label} empty={empty} isEmpty={devices.length === 0}>
      {devices.map((d) => <DeviceBadge key={d} device={d} size="md" />)}
    </RowShell>
  )
}

export function GeoRow({ label, codes, empty }: { label: string; codes: string[]; empty: string }): React.JSX.Element {
  return (
    <RowShell label={label} empty={empty} isEmpty={codes.length === 0}>
      {codes.map((g) => <GeoBadge key={g} code={g} size="md" />)}
    </RowShell>
  )
}
