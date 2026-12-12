import { BoxIcon, HardDriveIcon } from '@/icons'
import { plural } from '@/lib/plural'

interface Props {
  devices: number
  geos: number
}

export function TargetingSummary({ devices, geos }: Props): React.JSX.Element {
  const items: { icon: React.ElementType; label: string; value: string; tint: string }[] = [
    {
      icon: HardDriveIcon,
      label: 'Devices',
      value: devices > 0 ? `${devices} selected` : 'Any',
      tint: 'bg-[#E3F2EF] text-[#0F766E]',
    },
    {
      icon: BoxIcon,
      label: 'Geos',
      value: geos > 0 ? plural(geos, 'market') : 'Any',
      tint: 'bg-[#FFF7E0] text-[#A16207]',
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
      {items.map(it => {
        const Icon = it.icon
        return (
          <div
            key={it.label}
            className="rounded-lg border border-[rgba(55,50,47,0.12)] bg-white px-3 py-2 shadow-[0_1px_0_rgba(255,255,255,0.6)]"
          >
            <div className="flex items-center gap-1.5">
              <span className={`flex size-4 items-center justify-center rounded-md ${it.tint}`}>
                <Icon className="size-2.5" />
              </span>
              <span className="text-muted-foreground text-[10px] tracking-widest uppercase">
                {it.label}
              </span>
            </div>
            <div className="mt-1 truncate text-xs font-medium text-[#37322F]">{it.value}</div>
          </div>
        )
      })}
    </div>
  )
}
