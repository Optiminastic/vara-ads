'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Check } from 'lucide-react'
import { OnboardingSchema, type OnboardingInput } from './types'
import { Step1Account } from './Step1Account'

interface Props {
  initial: {
    projectName: string
    websiteUrl: string | null
  }
}

type Errors = Record<string, string>

export function OnboardingFlow({ initial }: Props): React.JSX.Element {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [errors, setErrors] = useState<Errors>({})

  const [s1, setS1] = useState<OnboardingInput>({
    projectName: initial.projectName,
    websiteUrl: initial.websiteUrl ?? undefined,
    contactEmail: undefined,
    telegramHandle: undefined,
    discordHandle: undefined,
    businessType: 'ECOMMERCE',
  })

  const handleSubmit = async (): Promise<void> => {
    const result = OnboardingSchema.safeParse(s1)
    if (!result.success) {
      setErrors(flatten(result.error.flatten().fieldErrors))
      return
    }
    setErrors({})
    setSubmitting(true)
    setError('')
    try {
      const res = await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result.data),
      })
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null
        setError(body?.error ?? 'Failed to save. Please try again.')
        setSubmitting(false)
        return
      }
      router.push('/dashboard')
      router.refresh()
    } catch {
      setError('Network error. Please try again.')
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {error && (
        <div className="bg-[rgba(239,68,68,0.07)] border border-[rgba(239,68,68,0.18)] rounded-lg px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <Step1Account
        values={s1}
        errors={errors as Partial<Record<keyof OnboardingInput, string>>}
        onChange={p => setS1(prev => ({ ...prev, ...p }))}
      />

      <div className="flex items-center justify-between gap-3 pt-2">
        <span />

        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting}
          className="h-11 px-6 rounded-full bg-[#37322F] text-white text-sm font-medium inline-flex items-center gap-2 shadow-[0px_0px_0px_2.5px_rgba(255,255,255,0.08)_inset,0_8px_20px_-6px_rgba(55,50,47,0.4)] hover:bg-[#2A2520] disabled:opacity-50 transition-all hover:-translate-y-px"
        >
          {submitting ? (
            <>
              <Loader2 size={14} className="animate-spin" /> Finishing…
            </>
          ) : (
            <>
              Finish setup <Check size={14} />
            </>
          )}
        </button>
      </div>
    </div>
  )
}

function flatten(field: Record<string, string[] | undefined>): Errors {
  const out: Errors = {}
  for (const [k, v] of Object.entries(field)) {
    if (v && v.length > 0) out[k] = v[0] as string
  }
  return out
}
