'use client'

import type { Objective } from '@prisma/client'

import { CircleCheckIcon, SquareWandSparkleIcon } from '@/icons'
import { OBJECTIVE_PRESETS, type ObjectivePreset } from '@/lib/campaignTemplates'

interface Props {
  selected: Objective
  onSelect: (objective: Objective) => void
}

interface CardProps {
  preset: ObjectivePreset
  active: boolean
  onClick: () => void
}

interface HighlightsProps {
  items: string[]
  active: boolean
}

function Highlights({ items, active }: HighlightsProps): React.JSX.Element {
  return (
    <div className="mt-auto flex flex-wrap gap-1 pt-0.5">
      {items.map(h => (
        <span
          key={h}
          className={`rounded-full border px-1.5 py-px text-[8px] font-medium tracking-wider uppercase ${
            active
              ? 'border-[#FFFFFF]/25 text-[#FAFAF8]/85'
              : 'text-muted-foreground border-[rgba(55,50,47,0.15)]'
          }`}
        >
          {h}
        </span>
      ))}
    </div>
  )
}

function ObjectiveCard({ preset, active, onClick }: CardProps): React.JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`group relative flex flex-col gap-1.5 rounded-lg border p-2.5 text-left transition-all ${
        active
          ? 'border-[#37322F] bg-[#37322F] text-[#FAFAF8] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_3px_rgba(55,50,47,0.2)]'
          : 'border-[rgba(55,50,47,0.15)] bg-white hover:border-[rgba(55,50,47,0.3)] hover:bg-[#F7F4F1]'
      }`}
    >
      {active && <CircleCheckIcon className="absolute top-1.5 right-1.5 size-3 text-[#FAFAF8]" />}
      <div>
        <div
          className={`text-[11px] leading-tight font-semibold ${active ? 'text-[#FAFAF8]' : 'text-[#37322F]'}`}
        >
          {preset.label}
        </div>
        <div
          className={`mt-1 text-[9px] leading-none tracking-widest uppercase ${active ? 'text-[#FAFAF8]/70' : 'text-muted-foreground/70'}`}
        >
          {preset.tagline}
        </div>
      </div>
      <p
        className={`text-[10px] leading-snug ${active ? 'text-[#FAFAF8]/85' : 'text-muted-foreground'}`}
      >
        {preset.blurb}
      </p>
      <Highlights items={preset.highlights} active={active} />
    </button>
  )
}

export function ObjectiveCards({ selected, onSelect }: Props): React.JSX.Element {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5">
        <span className="flex size-4 items-center justify-center rounded-md bg-[#E3F2EF] text-[#0F766E]">
          <SquareWandSparkleIcon className="size-2.5" />
        </span>
        <h3 className="text-muted-foreground text-[10px] font-semibold tracking-widest uppercase">
          Objective
        </h3>
      </div>
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {OBJECTIVE_PRESETS.map(p => (
          <ObjectiveCard
            key={p.objective}
            preset={p}
            active={selected === p.objective}
            onClick={() => onSelect(p.objective)}
          />
        ))}
      </div>
    </div>
  )
}
