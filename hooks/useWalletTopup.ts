'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useState } from 'react'

import { useQueryClient } from '@tanstack/react-query'

import { openCheckout } from '@/lib/razorpayCheckout'
import { createTopupOrder, verifyTopup } from '@/services/wallet'

export type TopupState =
  | { status: 'idle' }
  | { status: 'working'; step: 'order' | 'checkout' | 'verify' }
  | { status: 'done'; balanceMicros: number }
  | { status: 'error'; message: string }

interface UseWalletTopupResult {
  state: TopupState
  start: (amountInr: number) => Promise<void>
  reset: () => void
}

function messageOf(err: unknown): string {
  return err instanceof Error && err.message
    ? err.message
    : 'Something went wrong. Please try again.'
}

/**
 * Runs one top-up: server creates the order, Razorpay checkout takes the
 * payment, then the server verifies it with Razorpay and credits the ledger.
 * The webhook credits too, so a closed tab after paying still lands.
 */
export function useWalletTopup(): UseWalletTopupResult {
  const [state, setState] = useState<TopupState>({ status: 'idle' })
  const queryClient = useQueryClient()
  const router = useRouter()

  const start = useCallback(
    async (amountInr: number): Promise<void> => {
      try {
        setState({ status: 'working', step: 'order' })
        const order = await createTopupOrder(amountInr)
        setState({ status: 'working', step: 'checkout' })
        const outcome = await openCheckout(order)
        if (outcome.kind === 'dismissed') {
          setState(
            outcome.lastError
              ? { status: 'error', message: outcome.lastError }
              : { status: 'idle' },
          )
          return
        }
        setState({ status: 'working', step: 'verify' })
        const result = await verifyTopup(outcome.confirmation)
        setState({ status: 'done', balanceMicros: result.balanceMicros })
        await queryClient.invalidateQueries({ queryKey: ['wallet'] })
        router.refresh()
      } catch (err) {
        setState({ status: 'error', message: messageOf(err) })
      }
    },
    [queryClient, router],
  )

  const reset = useCallback((): void => setState({ status: 'idle' }), [])
  return { state, start, reset }
}
