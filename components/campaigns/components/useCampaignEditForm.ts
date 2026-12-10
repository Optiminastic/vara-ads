'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { toast } from 'sonner'

import { saveCampaignCreatives, updateCampaign } from '@/services/campaigns'

import {
  type CampaignEditFormState,
  type EditableCampaign,
  fromCampaign,
  toUpdateInput,
  validateEditForm,
} from './campaignEditFormState'

interface CampaignEditFormHook {
  form: CampaignEditFormState
  creativeIds: string[]
  setCreativeIds: (ids: string[]) => void
  saving: boolean
  patch: (p: Partial<CampaignEditFormState>) => void
  onSubmit: (e: React.FormEvent) => Promise<void>
}

/** Form state and save handler for the campaign edit page. */
export function useCampaignEditForm(
  campaign: EditableCampaign,
  linkedCreativeIds: string[],
): CampaignEditFormHook {
  const router = useRouter()
  const [form, setForm] = useState<CampaignEditFormState>(() => fromCampaign(campaign))
  const [creativeIds, setCreativeIds] = useState<string[]>(linkedCreativeIds)
  const [saving, setSaving] = useState(false)

  const patch = (p: Partial<CampaignEditFormState>): void => setForm(s => ({ ...s, ...p }))

  const onSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    const ruleError = validateEditForm(form)
    if (ruleError) {
      toast.error('Fix this before saving', { description: ruleError })
      return
    }
    setSaving(true)
    try {
      await updateCampaign(campaign.id, toUpdateInput(form))
      await saveCampaignCreatives(campaign.id, creativeIds)
      toast.success('Campaign updated', { description: 'Your changes have been saved.' })
      router.push(`/dashboard/campaigns/${campaign.id}`)
      router.refresh()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not save changes'
      toast.error('Save failed', { description: msg })
    } finally {
      setSaving(false)
    }
  }

  return { form, creativeIds, setCreativeIds, saving, patch, onSubmit }
}
