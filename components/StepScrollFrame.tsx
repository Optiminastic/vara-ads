'use client'

import { useScrollToTopOnStep } from '@/hooks/useScrollToTopOnStep'

interface Props {
  step: number
  className: string
  children: React.ReactNode
}

/** A multi-step form's outer box that scrolls back to its top on every step change (audit #33). */
export function StepScrollFrame({ step, className, children }: Props): React.JSX.Element {
  const top = useScrollToTopOnStep(step)
  return (
    <div ref={top} tabIndex={-1} className={`scroll-mt-3 outline-none ${className}`}>
      {children}
    </div>
  )
}
