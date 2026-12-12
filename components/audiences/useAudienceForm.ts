'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { withAudience } from '@/lib/adGroupDraft'
import { createAudience, updateAudience } from '@/services/audiences'

import { type AudienceRules, CreateAudienceSchema, emptyRules } from './types'

export interface EditableAudience {
  id: string
  name: string
  rules: AudienceRules
}

interface AudienceFormState {
  name: string
  setName: (name: string) => void
  rules: AudienceRules
  patchRules: (patch: Partial<AudienceRules>) => void
  error: string | null
  saving: boolean
  onSubmit: (e: React.FormEvent) => void
}

/** State and save logic for the create / edit audience form. */
export function useAudienceForm(audience?: EditableAudience, returnTo?: string): AudienceFormState {
  const router = useRouter()
  const [name, setName] = useState(audience?.name ?? '')
  const [rules, setRules] = useState<AudienceRules>(() => audience?.rules ?? emptyRules())
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const save = async (): Promise<void> => {
    const parsed = CreateAudienceSchema.safeParse({ name, rules })
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check the form')
      return
    }
    setSaving(true)
    setError(null)
    try {
      if (audience) await updateAudience(audience.id, parsed.data)
      const created = audience ? null : await createAudience(parsed.data)
      router.push(created && returnTo ? withAudience(returnTo, created.id) : '/dashboard/audiences')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the audience')
      setSaving(false)
    }
  }

  return {
    name,
    setName,
    rules,
    patchRules: patch => setRules(r => ({ ...r, ...patch })),
    error,
    saving,
    onSubmit: e => {
      e.preventDefault()
      void save()
    },
  }
}
