'use client'

import { useRouter } from 'next/navigation'

import {
  type UseMutationResult,
  type UseQueryResult,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { toast } from 'sonner'

import type { GoogleAdsStatus, ImportResult } from '@/components/google-ads/types'
import {
  type FoundAccounts,
  disconnectGoogleAds,
  getGoogleAdsStatus,
  importGoogleAdsAccount,
  refreshGoogleAdsAccounts,
  setGoogleAdsImport,
  startGoogleAdsConnect,
} from '@/services/googleAds'

const KEY = ['google-ads-status']

export function useGoogleAdsStatus(): UseQueryResult<GoogleAdsStatus> {
  return useQuery({ queryKey: KEY, queryFn: getGoogleAdsStatus })
}

interface GoogleAdsActions {
  connect: UseMutationResult<string, Error, void>
  disconnect: UseMutationResult<void, Error, void>
  refresh: UseMutationResult<FoundAccounts, Error, void>
  toggle: UseMutationResult<void, Error, { id: string; on: boolean }>
  importNow: UseMutationResult<ImportResult, Error, string>
}

function plural(n: number, one: string): string {
  return `${n} ${one}${n === 1 ? '' : 's'}`
}

function toastFound({ found, skipped }: FoundAccounts): void {
  if (skipped === 0) {
    toast.success(`Found ${plural(found, 'account')}`)
    return
  }
  toast.warning(
    `Found ${plural(found, 'usable account')}; Google refused ${skipped} (see the note)`,
  )
}

function useSettle(): () => void {
  const client = useQueryClient()
  const router = useRouter()
  return () => {
    void client.invalidateQueries({ queryKey: KEY })
    router.refresh()
  }
}

type Handlers = { settle: () => void; onError: (e: Error) => void }

function useConnectionActions({
  settle,
  onError,
}: Handlers): Pick<GoogleAdsActions, 'connect' | 'disconnect' | 'refresh'> {
  return {
    connect: useMutation({
      mutationFn: startGoogleAdsConnect,
      onSuccess: url => window.location.assign(url),
      onError,
    }),
    disconnect: useMutation({
      mutationFn: disconnectGoogleAds,
      onSuccess: () => {
        toast.success('Google Ads disconnected')
        settle()
      },
      onError,
    }),
    refresh: useMutation({
      mutationFn: refreshGoogleAdsAccounts,
      onSuccess: r => {
        toastFound(r)
        settle()
      },
      onError,
    }),
  }
}

function useAccountActions({
  settle,
  onError,
}: Handlers): Pick<GoogleAdsActions, 'toggle' | 'importNow'> {
  return {
    toggle: useMutation({
      mutationFn: ({ id, on }: { id: string; on: boolean }) => setGoogleAdsImport(id, on),
      onSuccess: settle,
      onError,
    }),
    importNow: useMutation({
      mutationFn: importGoogleAdsAccount,
      onSuccess: r => {
        toast.success(`Imported ${plural(r.campaigns, 'campaign')} and ${plural(r.ads, 'ad')}`)
        settle()
      },
      onError,
    }),
  }
}

/** Every Google Ads action, each refreshing the status (and imported pages) afterwards. */
export function useGoogleAdsActions(): GoogleAdsActions {
  const settle = useSettle()
  const onError = (e: Error): void => {
    toast.error(e.message)
    settle()
  }
  const handlers = { settle, onError }
  return { ...useConnectionActions(handlers), ...useAccountActions(handlers) }
}
