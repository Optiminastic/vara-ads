'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { toast } from 'sonner'

import { type ReviewDecision, reviewCreative } from '@/services/creativeReview'

interface ReviewDecisionHook {
  busy: boolean
  decide: (decision: ReviewDecision, reason?: string) => Promise<boolean>
}

/** Saves an admin's review decision and refreshes the queue (audit #29). */
export function useReviewDecision(creativeId: string): ReviewDecisionHook {
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  const decide = async (decision: ReviewDecision, reason = ''): Promise<boolean> => {
    setBusy(true)
    try {
      await reviewCreative(creativeId, decision, reason)
      toast.success(decision === 'APPROVED' ? 'Ad approved' : 'Ad rejected')
      router.refresh()
      return true
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save the decision')
      return false
    } finally {
      setBusy(false)
    }
  }

  return { busy, decide }
}
