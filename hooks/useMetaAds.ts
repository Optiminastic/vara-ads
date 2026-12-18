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

import type { MetaAdsStatus, MetaImportResult } from '@/components/meta-ads/types'
import {
  disconnectMetaAds,
  getMetaAdsStatus,
  importMetaAdsAccount,
  refreshMetaAdsAccounts,
  setMetaAdsImport,
  startMetaAdsConnect,
} from '@/services/metaAds'

const KEY = ['meta-ads-status']

export function useMetaAdsStatus(): UseQueryResult<MetaAdsStatus> {
  return useQuery({ queryKey: KEY, queryFn: getMetaAdsStatus })
}

interface MetaAdsActions {
  connect: UseMutationResult<string, Error, void>
  disconnect: UseMutationResult<void, Error, void>
  refresh: UseMutationResult<number, Error, void>
  toggle: UseMutationResult<void, Error, { id: string; on: boolean }>
  importNow: UseMutationResult<MetaImportResult, Error, string>
}

function plural(n: number, one: string): string {
  return `${n} ${one}${n === 1 ? '' : 's'}`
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
}: Handlers): Pick<MetaAdsActions, 'connect' | 'disconnect' | 'refresh'> {
  return {
    connect: useMutation({
      mutationFn: startMetaAdsConnect,
      onSuccess: url => window.location.assign(url),
      onError,
    }),
    disconnect: useMutation({
      mutationFn: disconnectMetaAds,
      onSuccess: () => {
        toast.success('Meta Ads disconnected')
        settle()
      },
      onError,
    }),
    refresh: useMutation({
      mutationFn: refreshMetaAdsAccounts,
      onSuccess: found => {
        toast.success(`Found ${plural(found, 'ad account')}`)
        settle()
      },
      onError,
    }),
  }
}

function useAccountActions({
  settle,
  onError,
}: Handlers): Pick<MetaAdsActions, 'toggle' | 'importNow'> {
  return {
    toggle: useMutation({
      mutationFn: ({ id, on }: { id: string; on: boolean }) => setMetaAdsImport(id, on),
      onSuccess: settle,
      onError,
    }),
    importNow: useMutation({
      mutationFn: importMetaAdsAccount,
      onSuccess: r => {
        toast.success(`Imported ${plural(r.campaigns, 'campaign')} and ${plural(r.ads, 'ad')}`)
        settle()
      },
      onError,
    }),
  }
}

/** Every Meta Ads action, each refreshing the status (and imported pages) afterwards. */
export function useMetaAdsActions(): MetaAdsActions {
  const settle = useSettle()
  const onError = (e: Error): void => {
    toast.error(e.message)
    settle()
  }
  const handlers = { settle, onError }
  return { ...useConnectionActions(handlers), ...useAccountActions(handlers) }
}
