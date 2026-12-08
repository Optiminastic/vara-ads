'use client'

import { useRouter } from 'next/navigation'

import { Button } from '@/components/ui/button'
import {
  ChevronLeftIcon,
  CircleOpenArrowRight,
  HourglassStartIcon,
  SquareWandSparkleIcon,
} from '@/icons'

const PRIMARY_CLASS =
  'h-8 gap-1.5 rounded-full bg-[#37322F] px-5 text-xs text-[#FAFAF8] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(55,50,47,0.18)] hover:bg-[#2A2520]'

interface BackButtonProps {
  step: number
  back: () => void
}

function BackButton({ step, back }: BackButtonProps): React.JSX.Element {
  const router = useRouter()
  if (step === 1) {
    return (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-8 rounded-full px-4 text-xs"
        onClick={() => router.back()}
      >
        Cancel
      </Button>
    )
  }
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="h-8 gap-1.5 rounded-full px-4 text-xs"
      onClick={back}
    >
      <ChevronLeftIcon className="size-3" /> Back
    </Button>
  )
}

interface ForwardButtonProps {
  step: number
  loading: boolean
  active: boolean
  next: () => void
  submit: () => Promise<void>
}

function ForwardButton({
  step,
  loading,
  active,
  next,
  submit,
}: ForwardButtonProps): React.JSX.Element {
  if (step < 2) {
    return (
      <Button size="sm" className={PRIMARY_CLASS} onClick={next}>
        Settings <CircleOpenArrowRight className="size-3" />
      </Button>
    )
  }
  return (
    <Button size="sm" disabled={loading} className={PRIMARY_CLASS} onClick={() => void submit()}>
      {loading ? (
        <HourglassStartIcon className="size-3" />
      ) : (
        <SquareWandSparkleIcon className="size-3" />
      )}
      {active ? 'Activate ad group' : 'Save as draft'}
    </Button>
  )
}

interface AdGroupFormFooterProps {
  step: number
  loading: boolean
  active: boolean
  back: () => void
  next: () => void
  submit: () => Promise<void>
}

/** Cancel/Back and Next/Submit buttons under the ad group form. */
export function AdGroupFormFooter({
  step,
  back,
  ...forward
}: AdGroupFormFooterProps): React.JSX.Element {
  return (
    <div className="flex items-center justify-between border-t border-[rgba(55,50,47,0.08)] pt-2.5">
      <BackButton step={step} back={back} />
      <ForwardButton step={step} {...forward} />
    </div>
  )
}
