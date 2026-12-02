'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CircleCheckIcon } from '@/icons'
import { submitOnboarding } from '@/services/onboarding'
import { OnboardingSchema, type OnboardingInput } from './types'
import { AccountStep } from './AccountStep'

interface Props {
  initial: {
    projectName: string
    websiteUrl: string | null
  }
}

type Errors = Partial<Record<keyof OnboardingInput, string>>

function flatten(field: Record<string, string[] | undefined>): Errors {
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(field)) {
    if (v && v.length > 0) out[k] = v[0] as string
  }
  return out
}

export function OnboardingFlow({ initial }: Props): React.JSX.Element {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [errors, setErrors] = useState<Errors>({})

  const [values, setValues] = useState<OnboardingInput>({
    projectName: initial.projectName,
    websiteUrl: initial.websiteUrl ?? undefined,
    contactEmail: undefined,
    telegramHandle: undefined,
    discordHandle: undefined,
    businessType: 'ECOMMERCE',
  })

  const handleSubmit = async (): Promise<void> => {
    const result = OnboardingSchema.safeParse(values)
    if (!result.success) {
      setErrors(flatten(result.error.flatten().fieldErrors))
      return
    }
    setErrors({})
    setSubmitting(true)
    setError('')
    try {
      await submitOnboarding(result.data)
      router.push('/dashboard')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error. Please try again.')
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col min-w-0">
      <header className="pb-6 border-b border-[rgba(10,10,10,0.08)]">
        <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0A0A0A]/45">
          Getting started
        </div>
        <h1 className="mt-1.5 text-[26px] sm:text-[28px] font-medium text-[#0A0A0A] tracking-[-0.02em] leading-[1.05]">
          <span className="font-instrument-serif italic font-normal text-[30px] sm:text-[32px] text-[#1F40CD] mr-1">
            About
          </span>
          your workspace
        </h1>
        <p className="mt-2 text-[13px] text-[#0A0A0A]/60 leading-relaxed max-w-xl">
          A few details so we can set up your account and reach the right audiences.
        </p>
      </header>

      <div className="py-7">
        {error && (
          <div className="mb-5 bg-[rgba(239,68,68,0.07)] border border-[rgba(239,68,68,0.2)] rounded-md px-3.5 py-2.5 text-[12.5px] text-red-700">
            {error}
          </div>
        )}
        <AccountStep
          values={values}
          errors={errors}
          onChange={p => setValues(prev => ({ ...prev, ...p }))}
        />
      </div>

      <footer className="flex items-center justify-between gap-3 pt-5 border-t border-[rgba(10,10,10,0.08)]">
        <span className="text-[11.5px] text-[#0A0A0A]/55">
          Required fields are marked <span className="text-[#1F40CD]">*</span>
        </span>
        <button
          type="button"
          onClick={() => void handleSubmit()}
          disabled={submitting}
          className="h-9 px-5 rounded-full bg-[#1F40CD] text-white text-[12.5px] font-medium inline-flex items-center gap-1.5 hover:bg-[#1A36B0] disabled:opacity-60 transition-colors"
        >
          {submitting ? 'Finishing…' : 'Finish setup'}
          {!submitting && <CircleCheckIcon className="size-3.5" />}
        </button>
      </footer>
    </div>
  )
}
