'use client'

import { useEffect, useState } from 'react'

import { toast } from 'sonner'

import { getAdUnitCode } from '@/services/ssp'

export interface AdUnitCodeState {
  snippet: string | null
  error: string
  copied: boolean
  copy: () => void
}

/** Loads one ad unit's code for the code generator page. */
export function useAdUnitCode(placementId: string): AdUnitCodeState {
  const [snippet, setSnippet] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    getAdUnitCode(placementId)
      .then(c => setSnippet(c.snippet))
      .catch(() => setError("Couldn't load the code. Refresh to try again."))
  }, [placementId])

  const copy = (): void => {
    if (!snippet) return
    navigator.clipboard.writeText(snippet).then(
      () => {
        setCopied(true)
        toast.success('Code copied')
      },
      () => toast.error("Couldn't copy. Select the code and copy it."),
    )
  }

  return { snippet, error, copied, copy }
}
