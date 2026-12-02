'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import type { PlacementStatus } from '@prisma/client'

import { AD_FORMAT_LABELS, type PlacementRow } from '@/components/ssp/inventory/types'
import { Checkbox } from '@/components/ui/checkbox'
import { ChevronLeftIcon } from '@/icons'
import { formatInr } from '@/lib/money'
import { deletePlacement, updatePlacementStatus } from '@/services/ssp'

import { PlacementStatusBadge } from './PlacementStatusBadge'
import { PlacementToggle } from './PlacementToggle'

interface Props {
  rows: PlacementRow[]
  hideFooter?: boolean
}

const HEADER_CELL =
  'px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0A0A0A]/55 align-middle'
const BODY_CELL = 'px-2.5 py-1.5 text-[12px] text-[#0A0A0A] align-middle'

function HeaderLabel({ label, align }: { label: string; align?: 'right' }): React.JSX.Element {
  return (
    <span
      className={`inline-flex items-center gap-1 ${align === 'right' ? 'w-full justify-end' : ''}`}
    >
      {label}
      <ChevronLeftIcon className="size-3 -rotate-90 text-[#0A0A0A]/35" />
    </span>
  )
}

function sizeLabel(p: PlacementRow): string {
  if (p.format !== 'BANNER') return '—'
  if (!p.width || !p.height) return '—'
  return `${p.width}×${p.height}`
}

function floorLabel(micros: number): string {
  if (micros === 0) return '—'
  return formatInr(micros)
}

export function PlacementsTable({ rows, hideFooter }: Props): React.JSX.Element {
  const router = useRouter()
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const allSelected = rows.length > 0 && selected.size === rows.length
  const someSelected = selected.size > 0 && !allSelected

  const toggleOne = (id: string): void => {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleAll = (): void => {
    setSelected(allSelected ? new Set() : new Set(rows.map(r => r.id)))
  }

  const handleStatus = async (id: string, status: PlacementStatus): Promise<void> => {
    await updatePlacementStatus(id, status)
    router.refresh()
  }

  const handleDelete = async (id: string, name: string): Promise<void> => {
    if (!confirm(`Delete placement "${name}"? This can't be undone.`)) return
    await deletePlacement(id)
    router.refresh()
  }

  return (
    <div className="overflow-x-auto">
      <table
        className="w-full text-left"
        style={{ borderCollapse: 'separate', borderSpacing: '0 2px' }}
      >
        <thead className="bg-white">
          <tr>
            <th className={`${HEADER_CELL} w-8`}>
              <Checkbox
                checked={allSelected ? true : someSelected ? 'indeterminate' : false}
                onCheckedChange={toggleAll}
                aria-label="Select all placements"
              />
            </th>
            <th className={`${HEADER_CELL} w-12`}>Off/On</th>
            <th className={HEADER_CELL}>
              <HeaderLabel label="Placement" />
            </th>
            <th className={HEADER_CELL}>
              <HeaderLabel label="Format" />
            </th>
            <th className={HEADER_CELL}>
              <HeaderLabel label="Size" />
            </th>
            <th className={HEADER_CELL}>
              <HeaderLabel label="Status" />
            </th>
            <th className={`${HEADER_CELL} text-right`}>
              <HeaderLabel label="Floor CPM" align="right" />
            </th>
            <th className={`${HEADER_CELL} text-right`}>
              <HeaderLabel label="Impr." align="right" />
            </th>
            <th className={`${HEADER_CELL} text-right`}>
              <HeaderLabel label="eCPM" align="right" />
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(row => {
            const isSelected = selected.has(row.id)
            return (
              <tr
                key={row.id}
                className={`transition-colors ${
                  isSelected ? 'bg-[#B45309]/5' : 'bg-white hover:bg-[#0A0A0A]/2.5'
                }`}
              >
                <td className={BODY_CELL}>
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={() => toggleOne(row.id)}
                    aria-label={`Select ${row.name}`}
                  />
                </td>
                <td className={BODY_CELL}>
                  <PlacementToggle
                    placementId={row.id}
                    placementName={row.name}
                    status={row.status}
                    onStatus={handleStatus}
                    onDelete={handleDelete}
                  />
                </td>
                <td className={`${BODY_CELL} min-w-44`}>
                  <div className="flex flex-col leading-tight">
                    <span className="text-[9.5px] font-semibold tracking-widest text-[#0A0A0A]/45 uppercase">
                      {AD_FORMAT_LABELS[row.format]}
                    </span>
                    <span className="mt-0.5 truncate font-mono text-[12.5px] font-medium text-[#B45309]">
                      {row.name}
                    </span>
                  </div>
                </td>
                <td className={`${BODY_CELL} text-[#0A0A0A]/75`}>{AD_FORMAT_LABELS[row.format]}</td>
                <td className={`${BODY_CELL} text-[#0A0A0A]/75 tabular-nums`}>{sizeLabel(row)}</td>
                <td className={BODY_CELL}>
                  <PlacementStatusBadge status={row.status} />
                </td>
                <td className={`${BODY_CELL} text-right tabular-nums`}>
                  {floorLabel(row.floorCpmMicros)}
                </td>
                <td className={`${BODY_CELL} text-right text-[#0A0A0A]/45 tabular-nums`}>—</td>
                <td className={`${BODY_CELL} text-right text-[#0A0A0A]/45 tabular-nums`}>—</td>
              </tr>
            )
          })}
        </tbody>
        {!hideFooter && rows.length > 0 && (
          <tfoot>
            <tr>
              <td
                className="px-2.5 py-1 text-[9px] tracking-widest text-[#0A0A0A]/45 uppercase"
                colSpan={9}
              >
                Excludes deleted items
                {selected.size > 0 && (
                  <span className="ml-2 tracking-normal text-[#B45309] normal-case">
                    · {selected.size} selected
                  </span>
                )}
              </td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  )
}
