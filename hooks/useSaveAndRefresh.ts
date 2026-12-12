'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

interface SaveState<T> {
  saving: boolean
  error: string | null
  save: (value: T) => Promise<boolean>
  reset: () => void
}

/** Run a save, show its error, and refresh the server page on success. */
export function useSaveAndRefresh<T>(action: (value: T) => Promise<unknown>): SaveState<T> {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function save(value: T): Promise<boolean> {
    setSaving(true)
    setError(null)
    try {
      await action(value)
      router.refresh()
      return true
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save. Try again.')
      return false
    } finally {
      setSaving(false)
    }
  }

  return { saving, error, save, reset: () => setError(null) }
}
