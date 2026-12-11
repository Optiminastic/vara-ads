'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import type { CampaignStatus } from '@prisma/client'
import { toast } from 'sonner'

import { isInsufficientFunds } from '@/lib/launchFunds'
import { deleteCampaign, updateCampaign } from '@/services/campaigns'

interface CampaignActionsHook {
  busy: boolean
  setStatus: (next: CampaignStatus) => void
  remove: () => void
}

function errorText(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback
}

function showStatusError(message: string, addFunds: () => void): void {
  if (isInsufficientFunds(message)) {
    toast.error('Not enough funds to activate', {
      description: message,
      action: { label: 'Add funds', onClick: addFunds },
    })
  } else {
    toast.error("Couldn't update the campaign", { description: message })
  }
}

/** Activate, pause and delete for one campaign, with the server's real reason on failure. */
export function useCampaignActions(id: string): CampaignActionsHook {
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  const changeStatus = async (next: CampaignStatus): Promise<void> => {
    setBusy(true)
    try {
      await updateCampaign(id, { status: next })
      router.refresh()
      if (next === 'ACTIVE')
        toast.success('Campaign activated', { description: 'Your campaign is now live.' })
      if (next === 'PAUSED') toast('Campaign paused', { description: 'It is no longer serving.' })
    } catch (err) {
      showStatusError(errorText(err, 'Please try again.'), () => router.push('/dashboard/billing'))
    } finally {
      setBusy(false)
    }
  }

  const deleteNow = async (): Promise<void> => {
    setBusy(true)
    try {
      await deleteCampaign(id)
      toast('Campaign deleted', { description: 'The campaign has been permanently removed.' })
      router.push('/dashboard/campaigns')
      router.refresh()
    } catch (err) {
      toast.error("Couldn't delete the campaign", {
        description: errorText(err, 'Please try again.'),
      })
      setBusy(false)
    }
  }

  return {
    busy,
    setStatus: next => void changeStatus(next),
    remove: () => void deleteNow(),
  }
}
