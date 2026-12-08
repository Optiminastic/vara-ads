'use client'

import type { TopupState } from '@/hooks/useWalletTopup'
import { CircleCheckIcon, TriangleWarningIcon } from '@/icons'
import { formatInr } from '@/lib/money'

interface Props {
  state: TopupState
}

const STEP_LABEL = {
  order: 'Creating your payment…',
  checkout: 'Complete the payment in the Razorpay window.',
  verify: 'Confirming your payment with Razorpay…',
} as const

/** Inline progress, success and error messages for a wallet top-up. */
export function TopupStatus({ state }: Props): React.JSX.Element | null {
  if (state.status === 'working') {
    return (
      <p role="status" className="text-muted-foreground text-[12px]">
        {STEP_LABEL[state.step]}
      </p>
    )
  }
  if (state.status === 'error') {
    return (
      <p
        role="alert"
        className="flex items-start gap-1.5 rounded-md bg-[#FEF3F2] px-3 py-2 text-[12px] text-[#B42318]"
      >
        <TriangleWarningIcon className="mt-px size-3.5 shrink-0" />
        <span>{state.message} No money was added. You can try again.</span>
      </p>
    )
  }
  if (state.status === 'done') {
    return (
      <div role="status" className="flex flex-col items-center gap-2 px-5 py-8 text-center">
        <CircleCheckIcon className="size-7 text-[#0F766E]" />
        <p className="text-[13px] font-medium text-[#37322F]">Payment received</p>
        <p className="text-muted-foreground text-[12px]">
          New wallet balance{' '}
          <span className="font-medium text-[#37322F] tabular-nums">
            {formatInr(state.balanceMicros)}
          </span>
        </p>
      </div>
    )
  }
  return null
}
