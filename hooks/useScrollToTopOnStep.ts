'use client'

import { type RefObject, useEffect, useRef } from 'react'

/**
 * Brings the top of a multi-step form into view whenever the step changes, and
 * moves keyboard focus there so screen readers start at the new step (audit #33).
 * Works with any scroll container (the dashboard scrolls inside <main>, not the window).
 */
export function useScrollToTopOnStep(step: number): RefObject<HTMLDivElement> {
  const ref = useRef<HTMLDivElement>(null)
  const first = useRef(true)

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const el = ref.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    el.focus({ preventScroll: true })
  }, [step])

  return ref
}
