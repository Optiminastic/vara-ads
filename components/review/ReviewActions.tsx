'use client'

import { useState } from 'react'

import type { CreativeReviewStatus } from '@prisma/client'

import { Button } from '@/components/ui/button'
import { useReviewDecision } from '@/hooks/useReviewDecision'

import { RejectForm } from './RejectForm'

interface Props {
  creativeId: string
  status: CreativeReviewStatus
}

/** Approve, or reject with a reason the advertiser will see (audit #29). */
export function ReviewActions({ creativeId, status }: Props): React.JSX.Element {
  const [rejecting, setRejecting] = useState(false)
  const { busy, decide } = useReviewDecision(creativeId)

  if (rejecting) {
    const reject = async (reason: string): Promise<void> => {
      if (await decide('REJECTED', reason)) setRejecting(false)
    }
    return (
      <RejectForm busy={busy} onCancel={() => setRejecting(false)} onReject={r => void reject(r)} />
    )
  }
  return (
    <div className="flex justify-end gap-2">
      {status !== 'REJECTED' && (
        <Button
          size="sm"
          variant="outline"
          className="h-7 text-[11px]"
          disabled={busy}
          onClick={() => setRejecting(true)}
        >
          Reject…
        </Button>
      )}
      {status !== 'APPROVED' && (
        <Button
          size="sm"
          className="h-7 bg-[#15803D] text-[11px] hover:bg-[#166534]"
          disabled={busy}
          onClick={() => void decide('APPROVED')}
        >
          Approve
        </Button>
      )}
    </div>
  )
}
