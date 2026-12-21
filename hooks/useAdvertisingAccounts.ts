'use client'

import { useState } from 'react'

import { type UseQueryResult, useQuery } from '@tanstack/react-query'

import type { AdvertisingAccountList } from '@/components/accounts/types'
import { listAdvertisingAccounts, switchAdvertisingAccount } from '@/services/advertisers'

export const ADVERTISING_ACCOUNTS_KEY = ['advertising-accounts'] as const

/** The accounts for the sidebar selector. */
export function useAdvertisingAccounts(): UseQueryResult<AdvertisingAccountList> {
  return useQuery({ queryKey: ADVERTISING_ACCOUNTS_KEY, queryFn: listAdvertisingAccounts })
}

/**
 * Opens an account in this sign-in. A full page load to the dashboard home
 * drops every piece of client state from the previous account (and the page
 * the user was on may not exist in the new one).
 */
export function openAccountDashboard(): void {
  window.location.assign('/dashboard')
}

interface Switcher {
  switching: string | null
  error: string | null
  switchTo: (id: string) => Promise<void>
}

export function useSwitchAccount(currentId: string): Switcher {
  const [switching, setSwitching] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const switchTo = async (id: string): Promise<void> => {
    if (id === currentId || switching) return
    setSwitching(id)
    setError(null)
    try {
      await switchAdvertisingAccount(id)
      openAccountDashboard()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not switch account')
      setSwitching(null)
    }
  }
  return { switching, error, switchTo }
}
