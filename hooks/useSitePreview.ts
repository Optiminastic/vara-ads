'use client'

import { useCallback, useEffect, useState } from 'react'

import type { SitePreview } from '@/components/ssp/site-ads/types'
import { getSitePreview } from '@/services/ssp'

export interface SitePreviewState {
  preview: SitePreview | null
  loading: boolean
  reload: () => void
}

/** Asks the backend how to show the publisher's site in the preview. */
export function useSitePreview(siteId: string, url: string): SitePreviewState {
  const [preview, setPreview] = useState<SitePreview | null>(null)
  const [loading, setLoading] = useState(true)
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    let live = true
    setLoading(true)
    getSitePreview(siteId)
      .then(p => {
        if (live) setPreview(p)
      })
      .catch((err: unknown) => {
        if (live)
          setPreview({
            mode: 'unavailable',
            url,
            message: err instanceof Error ? err.message : 'the preview failed',
          })
      })
      .finally(() => {
        if (live) setLoading(false)
      })
    return () => {
      live = false
    }
  }, [siteId, url, nonce])

  const reload = useCallback(() => setNonce(n => n + 1), [])
  return { preview, loading, reload }
}
