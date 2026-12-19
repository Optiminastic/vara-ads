'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

interface Props {
  busy: boolean
  onCancel: () => void
  onReject: (reason: string) => void
}

/** The reason the advertiser will see; at least 5 characters. */
export function RejectForm({ busy, onCancel, onReject }: Props): React.JSX.Element {
  const [reason, setReason] = useState('')
  return (
    <div className="space-y-2">
      <Textarea
        value={reason}
        onChange={e => setReason(e.target.value)}
        placeholder="Why is it rejected? The advertiser sees this, e.g. “The image is blurry; upload a sharper file.”"
        className="min-h-16 text-xs"
        maxLength={500}
        aria-label="Rejection reason"
      />
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="ghost" className="h-7 text-[11px]" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          size="sm"
          variant="destructive"
          className="h-7 text-[11px]"
          disabled={busy || reason.trim().length < 5}
          onClick={() => onReject(reason)}
        >
          Reject ad
        </Button>
      </div>
    </div>
  )
}
