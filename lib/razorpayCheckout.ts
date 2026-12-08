'use client'

import type { TopupConfirmation, TopupOrder } from '@/services/wallet'

// Razorpay's hosted checkout script. Only the public key id is ever passed to
// it; the key secret stays on the Rust backend.
const CHECKOUT_SRC = 'https://checkout.razorpay.com/v1/checkout.js'

interface RazorpaySuccess {
  razorpay_order_id: string
  razorpay_payment_id: string
  razorpay_signature: string
}

interface RazorpayFailure {
  error?: { description?: string }
}

interface RazorpayOptions {
  key: string
  amount: number
  currency: string
  order_id: string
  name: string
  description: string
  handler: (response: RazorpaySuccess) => void
  modal: { ondismiss: () => void }
  theme: { color: string }
}

interface RazorpayInstance {
  open: () => void
  on: (event: 'payment.failed', cb: (response: RazorpayFailure) => void) => void
}

type RazorpayConstructor = new (options: RazorpayOptions) => RazorpayInstance

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor
  }
}

export type CheckoutOutcome =
  | { kind: 'paid'; confirmation: TopupConfirmation }
  | { kind: 'dismissed'; lastError: string | null }

let loading: Promise<RazorpayConstructor> | null = null

/** Loads checkout.js once per page. */
export function loadRazorpay(): Promise<RazorpayConstructor> {
  if (window.Razorpay) return Promise.resolve(window.Razorpay)
  loading ??= new Promise<RazorpayConstructor>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = CHECKOUT_SRC
    script.async = true
    script.onload = (): void =>
      window.Razorpay ? resolve(window.Razorpay) : reject(new Error('Checkout unavailable'))
    script.onerror = (): void => {
      loading = null
      reject(new Error('Could not load Razorpay checkout. Check your connection and try again.'))
    }
    document.body.appendChild(script)
  })
  return loading
}

/**
 * Opens checkout for a server-created order. Resolves when the payment
 * succeeds or the buyer closes the window. A failed attempt keeps checkout
 * open so the buyer can retry; its message is reported if they then close it.
 */
export async function openCheckout(order: TopupOrder): Promise<CheckoutOutcome> {
  const Razorpay = await loadRazorpay()
  return new Promise<CheckoutOutcome>(resolve => {
    let lastError: string | null = null
    const rzp = new Razorpay({
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      order_id: order.orderId,
      name: 'Varaads',
      description: 'Add funds to your ad wallet',
      handler: r =>
        resolve({
          kind: 'paid',
          confirmation: {
            razorpayOrderId: r.razorpay_order_id,
            razorpayPaymentId: r.razorpay_payment_id,
            razorpaySignature: r.razorpay_signature,
          },
        }),
      modal: { ondismiss: () => resolve({ kind: 'dismissed', lastError }) },
      theme: { color: '#37322F' },
    })
    rzp.on('payment.failed', r => {
      lastError = r.error?.description ?? 'Payment failed'
    })
    rzp.open()
  })
}
