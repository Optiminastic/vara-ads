'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { makeDefaultAdvertisingAccount } from '@/services/advertisers'

interface Props {
  advertiserId: string
}

/** Makes this the account new sign-ins open. */
export function MakeDefaultButton({ advertiserId }: Props): React.JSX.Element {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const onClick = async (): Promise<void> => {
    setSaving(true)
    setError(null)
    try {
      await makeDefaultAdvertisingAccount(advertiserId)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save')
    }
    setSaving(false)
  }
  return (
    <span className="inline-flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        onClick={() => void onClick()}
        disabled={saving}
        className="h-6 border-[rgba(55,50,47,0.2)] bg-white px-2 text-[10px]"
      >
        {saving ? 'Saving…' : 'Make default'}
      </Button>
      {error && <span className="text-[10px] text-[#B91C1C]">{error}</span>}
    </span>
  )
}
