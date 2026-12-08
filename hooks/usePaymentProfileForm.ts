'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { toast } from 'sonner'

import {
  type PaymentProfileDraft,
  type PaymentProfileErrors,
  type PaymentProfileField,
  PaymentProfileSchema,
  type SavedPaymentProfile,
  toDraft,
} from '@/components/ssp/home/types'
import { savePaymentProfile } from '@/services/ssp'

export interface PaymentProfileForm {
  draft: PaymentProfileDraft
  errors: PaymentProfileErrors
  saving: boolean
  set: (field: PaymentProfileField, value: string) => void
  submit: () => Promise<boolean>
}

interface ValidationIssue {
  path: PropertyKey[]
  message: string
}

function issuesToErrors(issues: ValidationIssue[]): PaymentProfileErrors {
  const next: PaymentProfileErrors = {}
  for (const issue of issues) next[issue.path[0] as PaymentProfileField] ??= issue.message
  return next
}

/** State, validation and save of the "Tell us about you" form. */
export function usePaymentProfileForm(
  open: boolean,
  saved: SavedPaymentProfile | null,
): PaymentProfileForm {
  const router = useRouter()
  const [draft, setDraft] = useState<PaymentProfileDraft>(() => toDraft(saved))
  const [errors, setErrors] = useState<PaymentProfileErrors>({})
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    if (open) {
      setDraft(toDraft(saved))
      setErrors({})
    }
  }, [open, saved])

  const set = (field: PaymentProfileField, value: string): void => {
    setDraft(d => ({ ...d, [field]: value }))
    setErrors(e => ({ ...e, [field]: undefined }))
  }

  const submit = async (): Promise<boolean> => {
    const parsed = PaymentProfileSchema.safeParse(draft)
    if (!parsed.success) {
      setErrors(issuesToErrors(parsed.error.issues))
      return false
    }
    setSaving(true)
    try {
      await savePaymentProfile(parsed.data)
      toast.success('Your details are saved')
      router.refresh()
      return true
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't save your details")
      return false
    } finally {
      setSaving(false)
    }
  }

  return { draft, errors, saving, set, submit }
}
