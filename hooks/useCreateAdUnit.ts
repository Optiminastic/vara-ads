'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { toast } from 'sonner'

import { CreatePlacementSchema } from '@/components/ssp/inventory/types'
import { createPlacement } from '@/services/ssp'

export interface CreateAdUnit {
  error: string
  submitting: boolean
  clearError: () => void
  /** Validates and creates the unit, then opens its code page. */
  submit: (input: unknown) => Promise<void>
}

export function useCreateAdUnit(): CreateAdUnit {
  const router = useRouter()
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const submit = async (input: unknown): Promise<void> => {
    if (submitting) return
    const parsed = CreatePlacementSchema.safeParse(input)
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Check the form')
      return
    }
    setSubmitting(true)
    try {
      const { placement } = await createPlacement(parsed.data)
      toast.success(`Ad unit ${parsed.data.name} created`)
      router.push(`/dashboard/ads/units/${placement.id}/code`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't create the ad unit")
      setSubmitting(false)
    }
  }

  return { error, submitting, clearError: () => setError(''), submit }
}
