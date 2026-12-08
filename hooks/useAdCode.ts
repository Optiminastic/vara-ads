'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { toast } from 'sonner'

import type { VerifyResult } from '@/components/ssp/site-ads/types'
import { getAdCode, verifySiteCode } from '@/services/ssp'

export interface AdCodeState {
  snippet: string | null
  loadError: string
  copied: boolean
  verifying: boolean
  result: VerifyResult | null
  copy: () => Promise<void>
  verify: () => Promise<void>
}

async function copySnippet(snippet: string, onCopied: () => void): Promise<void> {
  await navigator.clipboard.writeText(snippet).then(
    () => {
      onCopied()
      toast.success('Code copied')
    },
    () => toast.error("Couldn't copy. Select the code and copy it."),
  )
}

/** Loads the site code when the dialog opens; copy and verify actions. */
export function useAdCode(open: boolean, siteId: string | null): AdCodeState {
  const router = useRouter()
  const [snippet, setSnippet] = useState<string | null>(null)
  const [loadError, setLoadError] = useState('')
  const [copied, setCopied] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [result, setResult] = useState<VerifyResult | null>(null)

  useEffect(() => {
    if (!open) return
    setResult(null)
    setCopied(false)
    getAdCode()
      .then(c => setSnippet(c.snippet))
      .catch(() => setLoadError("Couldn't load your code. Please try again."))
  }, [open])

  const copy = async (): Promise<void> => {
    if (!snippet) return
    await copySnippet(snippet, () => setCopied(true))
  }

  const verify = async (): Promise<void> => {
    if (!siteId || verifying) return
    setVerifying(true)
    try {
      const r = await verifySiteCode(siteId)
      setResult(r)
      if (r.verified) router.refresh()
    } catch (err) {
      setResult({
        verified: false,
        message: err instanceof Error ? err.message : "Couldn't check the site",
      })
    } finally {
      setVerifying(false)
    }
  }

  return { snippet, loadError, copied, verifying, result, copy, verify }
}
