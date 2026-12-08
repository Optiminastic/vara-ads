'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import type { CampaignStatus } from '@prisma/client'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { HourglassStartIcon, PauseIcon, PlayIcon } from '@/icons'
import { deleteAdGroup, updateAdGroup } from '@/services/ad-groups'

import { DeleteAdGroupButton } from './DeleteAdGroupButton'

interface Props {
  id: string
  status: CampaignStatus
}

interface AdGroupActionHandlers {
  busy: boolean
  setStatus: (next: CampaignStatus) => Promise<void>
  remove: () => Promise<void>
}

function useAdGroupActions(id: string): AdGroupActionHandlers {
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  const setStatus = async (next: CampaignStatus): Promise<void> => {
    setBusy(true)
    try {
      await updateAdGroup(id, { status: next })
      router.refresh()
      if (next === 'ACTIVE')
        toast.success('Ad group activated', { description: 'Now live and serving.' })
      else if (next === 'PAUSED')
        toast('Ad group paused', { description: 'No longer serving ads.' })
    } catch {
      toast.error('Something went wrong', { description: 'Could not update the ad group.' })
    } finally {
      setBusy(false)
    }
  }

  const remove = async (): Promise<void> => {
    setBusy(true)
    try {
      await deleteAdGroup(id)
      toast('Ad group deleted')
      router.push('/dashboard/ad-groups')
      router.refresh()
    } catch {
      toast.error('Something went wrong', { description: 'Could not delete the ad group.' })
      setBusy(false)
    }
  }

  return { busy, setStatus, remove }
}

export function AdGroupActions({ id, status }: Props): React.JSX.Element {
  const { busy, setStatus, remove } = useAdGroupActions(id)
  const isActive = status === 'ACTIVE'
  const isPaused = status === 'PAUSED' || status === 'DRAFT'

  return (
    <div className="flex items-center gap-1.5">
      {isPaused && (
        <Button
          size="sm"
          className="h-8 gap-1 rounded-full bg-[#37322F] px-3.5 text-xs text-[#FAFAF8] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(55,50,47,0.18)] hover:bg-[#2A2520]"
          disabled={busy}
          onClick={() => void setStatus('ACTIVE')}
        >
          {busy ? <HourglassStartIcon className="size-3" /> : <PlayIcon className="size-3" />}
          Activate
        </Button>
      )}
      {isActive && (
        <Button
          size="sm"
          variant="outline"
          className="h-8 gap-1 rounded-full border-[rgba(55,50,47,0.16)] bg-white px-3.5 text-xs"
          disabled={busy}
          onClick={() => void setStatus('PAUSED')}
        >
          {busy ? <HourglassStartIcon className="size-3" /> : <PauseIcon className="size-3" />}
          Pause
        </Button>
      )}
      <DeleteAdGroupButton busy={busy} onConfirm={() => void remove()} />
    </div>
  )
}
