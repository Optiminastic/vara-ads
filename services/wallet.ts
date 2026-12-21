import { z } from 'zod'

import type { WalletSummary, WalletTxRow } from '@/components/wallet/types'
import { apiFetch } from '@/lib/apiFetch'

export interface WalletApiResponse {
  wallet: WalletSummary
  transactions: WalletTxRow[]
}

async function jsonOrThrow<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string }
    throw new Error(body.error ?? `Request failed: ${res.status}`)
  }
  return res.json() as Promise<T>
}

export async function getWallet(): Promise<WalletApiResponse> {
  return jsonOrThrow(await apiFetch('/api/wallet', { cache: 'no-store' }))
}

const TopupOrderSchema = z.object({
  orderId: z.string().startsWith('order_'),
  amount: z.number().int().positive(),
  currency: z.literal('INR'),
  keyId: z.string().startsWith('rzp_'),
})
export type TopupOrder = z.infer<typeof TopupOrderSchema>

const TopupResultSchema = z.object({ credited: z.boolean(), balanceMicros: z.number() })
export type TopupResult = z.infer<typeof TopupResultSchema>

/** Values Razorpay checkout passes to its success handler. */
export interface TopupConfirmation {
  razorpayOrderId: string
  razorpayPaymentId: string
  razorpaySignature: string
}

async function postJson(path: string, body: unknown): Promise<unknown> {
  return jsonOrThrow<unknown>(
    await apiFetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  )
}

/** Creates a Razorpay order on the server; the server fixes the amount. */
export async function createTopupOrder(amountInr: number): Promise<TopupOrder> {
  return TopupOrderSchema.parse(await postJson('/api/wallet/topup/order', { amountInr }))
}

/** Confirms a completed checkout; the server re-checks it with Razorpay before crediting. */
export async function verifyTopup(confirmation: TopupConfirmation): Promise<TopupResult> {
  return TopupResultSchema.parse(await postJson('/api/wallet/topup/verify', confirmation))
}
