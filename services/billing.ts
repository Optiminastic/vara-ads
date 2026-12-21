import { z } from 'zod'

import {
  type BillingDocumentRow,
  BillingDocumentSchema,
  type BillingFormValues,
} from '@/components/billing/types'
import { apiFetch } from '@/lib/apiFetch'

async function errorOf(res: Response): Promise<Error> {
  const body = (await res.json().catch(() => ({}))) as { error?: string }
  return new Error(body.error ?? `Request failed: ${res.status}`)
}

/** Save who receipts are made out to (audit #40). */
export async function saveBillingProfile(values: BillingFormValues): Promise<void> {
  const res = await apiFetch('/api/billing/profile', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...values,
      gstin: values.gstin || null,
      addressLine2: values.addressLine2 || null,
    }),
  })
  if (!res.ok) throw await errorOf(res)
}

const ListSchema = z.object({ documents: z.array(BillingDocumentSchema) })

/** Receipts and refund notes, newest first; missing ones are issued first. */
export async function listBillingDocuments(): Promise<BillingDocumentRow[]> {
  const res = await apiFetch('/api/billing/documents', { cache: 'no-store' })
  if (!res.ok) throw await errorOf(res)
  return ListSchema.parse(await res.json()).documents
}
