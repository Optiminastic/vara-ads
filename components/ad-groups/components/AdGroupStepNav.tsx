'use client'

import { CircleCheckIcon, NavAdGroupsIcon, SpendIcon } from '@/icons'

interface StepDef {
  label: string
  icon: React.ElementType
}

const STEPS: StepDef[] = [
  { label: 'Basics', icon: NavAdGroupsIcon },
  { label: 'Settings', icon: SpendIcon },
]

type DotState = 'active' | 'done' | 'reachable' | 'locked'

const BUTTON_CLASS: Record<DotState, string> = {
  active: 'bg-[#37322F] text-[#FAFAF8]',
  done: 'text-[#37322F] hover:bg-[#37322F]/[0.06]',
  reachable: 'text-muted-foreground hover:bg-[#37322F]/[0.04]',
  locked: 'text-muted-foreground/50 cursor-not-allowed',
}

const BADGE_CLASS: Record<DotState, string> = {
  active: 'bg-[#F7F5F3]/15 text-[#FAFAF8]',
  done: 'bg-[#37322F] text-[#FAFAF8]',
  reachable: 'bg-[rgba(55,50,47,0.06)] text-current',
  locked: 'bg-[rgba(55,50,47,0.06)] text-current',
}

function dotState(index: number, current: number, furthest: number): DotState {
  if (index === current) return 'active'
  if (index < current) return 'done'
  if (index <= furthest) return 'reachable'
  return 'locked'
}

interface DotProps {
  step: StepDef
  index: number
  current: number
  furthest: number
  onClick: () => void
}

function StepDot({ step, index, current, furthest, onClick }: DotProps): React.JSX.Element {
  const done = index < current
  const active = index === current
  const reachable = index <= furthest
  const state = dotState(index, current, furthest)
  const Icon = step.icon

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!reachable}
      className={`group flex flex-1 items-center gap-1.5 rounded-md px-2 py-1.5 text-left transition-colors ${BUTTON_CLASS[state]}`}
    >
      <div
        className={`flex size-5 shrink-0 items-center justify-center rounded-full ${BADGE_CLASS[state]}`}
      >
        {done ? <CircleCheckIcon className="size-3" /> : <Icon className="size-3" />}
      </div>
      <span className={`truncate text-[11px] ${active || done ? 'font-semibold' : 'font-medium'}`}>
        {step.label}
      </span>
    </button>
  )
}

interface AdGroupStepNavProps {
  step: number
  furthestStep: number
  goTo: (n: number) => void
}

/** The step bar at the top of the ad group form. */
export function AdGroupStepNav({
  step,
  furthestStep,
  goTo,
}: AdGroupStepNavProps): React.JSX.Element {
  return (
    <div className="rounded-xl border border-[rgba(55,50,47,0.12)] bg-white/60 p-1 shadow-[0_1px_0_rgba(255,255,255,0.6)]">
      <div className="flex items-stretch gap-0.5">
        {STEPS.map((s, i) => (
          <StepDot
            key={s.label}
            step={s}
            index={i}
            current={step - 1}
            furthest={furthestStep - 1}
            onClick={() => goTo(i + 1)}
          />
        ))}
      </div>
    </div>
  )
}
