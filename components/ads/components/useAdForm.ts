'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import type { CreativeFormat } from '@prisma/client'
import { toast } from 'sonner'

import { createCreative } from '@/services/creatives'

export interface AdFormState {
  campaignId: string
  name: string
  format: CreativeFormat
  assetUrl: string
  clickUrl: string
}

interface AdFormHook {
  state: AdFormState
  error: string | null
  loading: boolean
  update: (patch: Partial<AdFormState>) => void
  submit: () => Promise<void>
}

function validateAdForm(state: AdFormState): string | null {
  if (!state.campaignId) return 'Select a campaign'
  if (!state.name.trim()) return 'Creative name is required'
  if (!state.assetUrl) return 'Asset URL is required'
  if (!state.clickUrl) return 'Click URL is required'
  return null
}

/** State and submit handler for the new-creative form. */
export function useAdForm(defaultCampaignId: string): AdFormHook {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [state, setState] = useState<AdFormState>({
    campaignId: defaultCampaignId,
    name: '',
    format: 'BANNER',
    assetUrl: '',
    clickUrl: '',
  })

  const update = (patch: Partial<AdFormState>): void => setState(s => ({ ...s, ...patch }))

  const submit = async (): Promise<void> => {
    setError(null)
    const invalid = validateAdForm(state)
    if (invalid) {
      setError(invalid)
      return
    }
    setLoading(true)
    try {
      await createCreative({
        campaignId: state.campaignId,
        name: state.name,
        format: state.format,
        assetUrl: state.assetUrl,
        clickUrl: state.clickUrl,
      })
      toast.success('Creative created', {
        description: 'It will serve once its campaign is active.',
      })
      router.push('/dashboard/ads')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create creative')
      setLoading(false)
    }
  }

  return { state, error, loading, update, submit }
}
