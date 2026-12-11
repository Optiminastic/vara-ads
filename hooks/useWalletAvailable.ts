'use client'

import { useEffect, useState } from 'react'

import { getWallet } from '@/services/wallet'

/** The wallet's available balance (balance minus reserved), or null until loaded. */
export function useWalletAvailable(): number | null {
  const [available, setAvailable] = useState<number | null>(null)
  useEffect(() => {
    let cancelled = false
    getWallet()
      .then(({ wallet }) => {
        if (!cancelled) setAvailable(wallet.balanceMicros - wallet.reservedMicros)
      })
      .catch(() => undefined)
    return (): void => {
      cancelled = true
    }
  }, [])
  return available
}
