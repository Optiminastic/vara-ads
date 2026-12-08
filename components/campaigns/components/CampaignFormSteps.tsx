'use client'

import { Fragment } from 'react'

interface StepDef {
  label: string
}

export const CAMPAIGN_FORM_STEPS: StepDef[] = [
  { label: 'Campaign' },
  { label: 'Budget' },
  { label: 'Ad Group' },
  { label: 'Ads' },
  { label: 'Review' },
]

type DotState = 'active' | 'done' | 'reachable' | 'locked'

const CIRCLE_CLASS: Record<DotState, string> = {
  active: 'bg-[#37322F] text-[#FAFAF8] shadow-[0_0_0_3px_rgba(55,50,47,0.14)]',
  done: 'bg-[#37322F] text-[#FAFAF8]',
  reachable: 'bg-[rgba(55,50,47,0.08)] text-[#37322F] hover:bg-[rgba(55,50,47,0.15)]',
  locked: 'text-muted-foreground/30 bg-[rgba(55,50,47,0.04)]',
}

const LABEL_CLASS: Record<DotState, string> = {
  active: 'font-semibold text-[#37322F]',
  done: 'font-medium text-[#37322F]',
  reachable: 'text-muted-foreground font-medium',
  locked: 'text-muted-foreground/30 font-medium',
}

function dotState(index: number, current: number, furthest: number): DotState {
  if (index === current) return 'active'
  if (index < current) return 'done'
  if (index <= furthest) return 'reachable'
  return 'locked'
}

function DoneCheck(): React.JSX.Element {
  return (
    <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
      <path
        d="M2 5.5l2.5 2.5 4.5-5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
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
  const reachable = index <= furthest
  const state = dotState(index, current, furthest)

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!reachable}
      className={`flex flex-col items-center gap-1.5 ${!reachable ? 'cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <div
        className={`flex size-7 items-center justify-center rounded-full transition-all duration-200 ${CIRCLE_CLASS[state]}`}
      >
        {done ? (
          <DoneCheck />
        ) : (
          <span className="text-[10px] leading-none font-bold">{index + 1}</span>
        )}
      </div>
      <span
        className={`text-[10px] whitespace-nowrap transition-colors duration-200 ${LABEL_CLASS[state]}`}
      >
        {step.label}
      </span>
    </button>
  )
}

interface CampaignFormStepsProps {
  current: number
  furthest: number
  goTo: (n: number) => void
}

/** Numbered step progress across the top of the campaign wizard. */
export function CampaignFormSteps({
  current,
  furthest,
  goTo,
}: CampaignFormStepsProps): React.JSX.Element {
  const adj = current - 1
  const furthAdj = furthest - 1
  return (
    <div className="flex items-start px-4 py-3">
      {CAMPAIGN_FORM_STEPS.map((s, i) => (
        <Fragment key={s.label}>
          <StepDot
            step={s}
            index={i}
            current={adj}
            furthest={furthAdj}
            onClick={() => goTo(i + 1)}
          />
          {i < CAMPAIGN_FORM_STEPS.length - 1 && (
            <div
              className={`mt-[13px] h-px flex-1 transition-colors duration-300 ${
                i < adj ? 'bg-[#37322F]' : 'bg-[rgba(55,50,47,0.12)]'
              }`}
            />
          )}
        </Fragment>
      ))}
    </div>
  )
}
