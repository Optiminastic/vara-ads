'use client'

import { useEffect, useState } from 'react'

import { type SavedAudience, listAudiences } from '@/services/audiences'

/**
 * The advertiser's saved audiences. Reloads when the tab regains focus, so an
 * audience created in another tab shows up without leaving the wizard.
 */
export function useSavedAudiences(): SavedAudience[] {
  const [audiences, setAudiences] = useState<SavedAudience[]>([])
  useEffect(() => {
    let cancelled = false
    const load = (): void => {
      listAudiences()
        .then(list => {
          if (!cancelled) setAudiences(list)
        })
        .catch(() => undefined)
    }
    load()
    window.addEventListener('focus', load)
    return (): void => {
      cancelled = true
      window.removeEventListener('focus', load)
    }
  }, [])
  return audiences
}
