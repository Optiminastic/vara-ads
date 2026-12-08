import { CircleCheckIcon } from '@/icons'

type StepState = 'required' | 'optional' | 'done'

interface GetStartedCardProps {
  tag: string
  title: string
  state: StepState
  illustration: React.ReactNode
  /** The call-to-action button or link. */
  action: React.ReactNode
}

const STATE_TEXT: Record<StepState, string> = {
  required: 'Required',
  optional: 'Optional',
  done: 'Completed',
}

/** One setup step on the SSP Home page, like the AdSense onboarding cards. */
export function GetStartedCard({
  tag,
  title,
  state,
  illustration,
  action,
}: GetStartedCardProps): React.JSX.Element {
  return (
    <div className="flex flex-col rounded-xl border border-[rgba(55,50,47,0.12)] bg-white p-5 shadow-[0_1px_0_rgba(255,255,255,0.6),0_8px_24px_-14px_rgba(55,50,47,0.18)]">
      <div className="flex items-center gap-2">
        {state === 'required' && (
          <span
            aria-hidden
            className="flex size-4 items-center justify-center rounded-full bg-[#E8A33D] text-[10px] font-bold text-white"
          >
            !
          </span>
        )}
        {state === 'done' && <CircleCheckIcon aria-hidden className="size-4 text-[#15803D]" />}
        <span className="text-muted-foreground text-[10px] font-semibold tracking-widest uppercase">
          {tag}
        </span>
      </div>
      <h3 className="mt-2 text-[15px] font-medium tracking-tight text-[#37322F]">{title}</h3>
      <p
        className={`mt-1 text-[11px] ${state === 'done' ? 'text-[#15803D]' : 'text-muted-foreground'}`}
      >
        {STATE_TEXT[state]}
      </p>
      <div className="flex flex-1 items-center justify-center py-5">{illustration}</div>
      <div className="flex justify-center">{action}</div>
    </div>
  )
}
