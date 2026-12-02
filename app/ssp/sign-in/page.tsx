'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useState } from 'react'

import { Eye, EyeOff } from 'lucide-react'

import {
  SwissAuthHeader,
  SwissDivider,
  SwissError,
  SwissField,
  SwissGoogleButton,
  SwissInput,
  SwissSubmit,
} from '@/components/landing/SwissAuthForm'
import { SwissAuthShell } from '@/components/landing/SwissAuthShell'
import { signIn } from '@/lib/auth-client'

export default function SspSignInPage(): React.JSX.Element {
  return (
    <Suspense
      fallback={
        <SspSignInShell>
          <div className="h-64" />
        </SspSignInShell>
      }
    >
      <SspSignInForm />
    </Suspense>
  )
}

function SspSignInShell({ children }: { children: React.ReactNode }): React.JSX.Element {
  return (
    <SwissAuthShell
      eyebrow="SUPPLY-SIDE · PUBLISHER CONSOLE"
      panelHeading="Sell inventory, keep the proof"
      panelBody="List ad slots, set floor prices in ₹, and get paid to your bank or UPI against a transparent ledger."
      panelMeta="VARA · SSP · LIVE 2026"
      backHref="/ssp"
      backLabel="Back to SSP"
    >
      {children}
    </SwissAuthShell>
  )
}

function SspSignInForm(): React.JSX.Element {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/ssp/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent): Promise<void> {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const result = await signIn.email({ email, password })
      if (result.error) {
        setError(result.error.message || 'Invalid credentials. Please try again.')
      } else {
        router.push(callbackUrl)
        router.refresh()
      }
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleGoogle(): Promise<void> {
    setError(null)
    setGoogleLoading(true)
    try {
      await signIn.social({
        provider: 'google',
        callbackURL: callbackUrl,
        newUserCallbackURL: '/ssp/onboarding',
      })
    } catch {
      setError('Google sign-in failed. Please try again.')
      setGoogleLoading(false)
    }
  }

  const disabled = loading || googleLoading

  return (
    <SspSignInShell>
      <SwissAuthHeader
        eyebrow="SSP · SIGN IN"
        title="Welcome back"
        body="Sign in to manage your publisher inventory."
      />

      <SwissError message={error} />

      <SwissGoogleButton
        onClick={() => void handleGoogle()}
        loading={googleLoading}
        disabled={disabled}
        label="Continue with Google"
      />

      <SwissDivider label="OR CONTINUE WITH EMAIL" />

      <form onSubmit={e => void handleSubmit(e)}>
        <SwissField label="Email address">
          <SwissInput
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@publisher.com"
            autoComplete="email"
            required
            disabled={disabled}
          />
        </SwissField>

        <SwissField
          label="Password"
          hint={
            <Link href="/forgot-password" className="transition-colors hover:text-[#1f40cd]">
              Forgot?
            </Link>
          }
        >
          <div className="relative">
            <SwissInput
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
              disabled={disabled}
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowPassword(!showPassword)}
              className="absolute top-1/2 right-2 -translate-y-1/2 text-[#37322F]/55 hover:text-[#1f40cd]"
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </SwissField>

        <SwissSubmit
          loading={loading}
          disabled={disabled}
          label="Sign in"
          loadingLabel="Signing in…"
        />
      </form>

      <p className="mt-6 text-[12px] text-[#37322F]/65">
        Don&apos;t have an account?{' '}
        <Link href="/ssp/sign-up" className="text-[#1f40cd] underline-offset-4 hover:underline">
          Create one
        </Link>
      </p>

      <p className="mt-3 text-[12px] text-[#37322F]/55">
        Looking for the advertiser console?{' '}
        <Link href="/dsp/sign-in" className="text-[#1f40cd] underline-offset-4 hover:underline">
          DSP sign in
        </Link>
      </p>

      <p className="mt-6 text-[11px] tracking-[0.04em] text-[#37322F]/45">
        By signing in you agree to our{' '}
        <Link href="/terms" className="underline underline-offset-4">
          Terms
        </Link>{' '}
        &{' '}
        <Link href="/privacy" className="underline underline-offset-4">
          Privacy
        </Link>
        .
      </p>
    </SspSignInShell>
  )
}
