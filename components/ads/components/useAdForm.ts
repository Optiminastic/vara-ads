'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { toast } from 'sonner'

import {
  type CreativeDraft,
  creativeIssue,
  creativePayload,
  emptyCreative,
} from '@/lib/creativeDraft'
import { createCreative } from '@/services/creatives'

export interface AdFormState extends CreativeDraft {
  campaignId: string
  /** Empty means the whole campaign (audit #23). */
  adGroupId: string
  name: string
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
  if (!state.clickUrl) return 'Click URL is required'
  return creativeIssue(state) || null
}

/** State and submit handler for the new-creative form. */
export function useAdForm(defaultCampaignId: string, defaultAdGroupId = ''): AdFormHook {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [state, setState] = useState<AdFormState>({
    ...emptyCreative(),
    campaignId: defaultCampaignId,
    adGroupId: defaultCampaignId ? defaultAdGroupId : '',
    name: '',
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
        ...(state.adGroupId && { adGroupId: state.adGroupId }),
        name: state.name,
        clickUrl: state.clickUrl,
        ...creativePayload(state),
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
