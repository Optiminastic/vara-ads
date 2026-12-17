'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import type { CopyFormValues, CopyResult } from '@/components/google-ads/importedTypes'
import { copyGoogleAdsCampaign } from '@/services/googleAds'

interface CopyState {
  busy: boolean
  error: string | null
  result: CopyResult | null
  copy: (values: CopyFormValues) => Promise<void>
  reset: () => void
}

/** Runs "Copy to Varaads" for one imported campaign and keeps its result. */
export function useCopyGoogleAdsCampaign(id: string): CopyState {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<CopyResult | null>(null)

  async function copy(values: CopyFormValues): Promise<void> {
    setBusy(true)
    setError(null)
    try {
      setResult(await copyGoogleAdsCampaign(id, values))
      router.refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The copy failed. Try again.')
    } finally {
      setBusy(false)
    }
  }

  function reset(): void {
    setResult(null)
    setError(null)
  }

  return { busy, error, result, copy, reset }
}
