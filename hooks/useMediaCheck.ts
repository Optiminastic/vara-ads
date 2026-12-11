'use client'

import { useEffect, useRef } from 'react'

import type { CreativeDraft, MediaCheck } from '@/lib/creativeDraft'
import { measureUrl } from '@/lib/mediaSize'

const DELAY_MS = 400

/** Measures the ad's image or video in the browser whenever its URL changes (audit #25). */
export function useMediaCheck(draft: CreativeDraft, onChecked: (c: MediaCheck) => void): void {
  const report = useRef(onChecked)
  report.current = onChecked
  const url = draft.assetUrl.trim()
  const video = draft.format === 'VIDEO'
  const done = draft.checked?.url === url || draft.format === 'HTML5'

  useEffect(() => {
    if (!url || done) return
    let live = true
    const timer = setTimeout(() => {
      void measureUrl(url, video).then(size => {
        if (!live) return
        report.current(
          size ? { url, size: { width: size.width, height: size.height } } : { url, failed: true },
        )
      })
    }, DELAY_MS)
    return (): void => {
      live = false
      clearTimeout(timer)
    }
  }, [url, video, done])
}
