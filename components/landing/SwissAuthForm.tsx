'use client'

import type { JSX, ReactNode } from 'react'

export interface SwissAuthHeaderProps {
  eyebrow: string
  title: string
  body?: string
}

export function SwissAuthHeader({ eyebrow, title, body }: SwissAuthHeaderProps): JSX.Element {
  return (
    <div className="mb-8">
      <div className="text-[11px] tracking-[0.18em] text-[#37322F]/55">{eyebrow}</div>
      <h1 className="mt-3 text-[28px] leading-[0.95] font-medium tracking-[-0.01em] text-[#1f40cd] uppercase sm:text-[32px]">
        {title}
      </h1>
      {body && <p className="mt-3 text-[13px] text-[#37322F]/70">{body}</p>}
    </div>
  )
}

export function SwissError({ message }: { message: string | null }): JSX.Element | null {
  if (!message) return null
  return (
    <div
      role="alert"
      className="mb-5 border border-[#c2410c] bg-[#c2410c]/5 px-3 py-2 text-[12px] tracking-[0.04em] text-[#c2410c]"
    >
      {message}
    </div>
  )
}

export interface SwissFieldProps {
  label: string
  hint?: ReactNode
  children: ReactNode
}

export function SwissField({ label, hint, children }: SwissFieldProps): JSX.Element {
  return (
    <div className="mb-5 flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <label className="text-[10px] font-medium tracking-[0.14em] text-[#1f40cd]">
          {label.toUpperCase()}
        </label>
        {hint && <div className="text-[11px] text-[#37322F]/55">{hint}</div>}
      </div>
      {children}
    </div>
  )
}

export interface SwissInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'className'
> {
  invalid?: boolean
}

export function SwissInput({ invalid, ...props }: SwissInputProps): JSX.Element {
  return (
    <input
      {...props}
      className={`h-11 w-full border-b bg-transparent px-3 text-[14px] text-[#37322F] outline-none ${
        invalid ? 'border-[#c2410c]' : 'border-[#37322F]/25'
      } transition-colors placeholder:text-[#37322F]/35 focus:border-[#1f40cd]`}
    />
  )
}

export interface SwissTextareaProps extends Omit<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  'className'
> {
  invalid?: boolean
}

export function SwissTextarea({ invalid, ...props }: SwissTextareaProps): JSX.Element {
  return (
    <textarea
      {...props}
      className={`w-full border bg-transparent px-3 py-3 text-[14px] text-[#37322F] outline-none ${
        invalid ? 'border-[#c2410c]' : 'border-[#37322F]/25'
      } min-h-[100px] resize-y transition-colors placeholder:text-[#37322F]/35 focus:border-[#1f40cd]`}
    />
  )
}

export interface SwissSubmitProps {
  loading?: boolean
  label: string
  loadingLabel: string
  disabled?: boolean
}

export function SwissSubmit({
  loading,
  label,
  loadingLabel,
  disabled,
}: SwissSubmitProps): JSX.Element {
  return (
    <button
      type="submit"
      disabled={disabled || loading}
      className="mt-2 h-12 w-full bg-[#1f40cd] text-xs font-medium tracking-[0.14em] text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {loading ? loadingLabel.toUpperCase() : label.toUpperCase()}
    </button>
  )
}

export interface SwissGoogleButtonProps {
  loading?: boolean
  onClick: () => void
  disabled?: boolean
  label: string
}

export function SwissGoogleButton({
  loading,
  onClick,
  disabled,
  label,
}: SwissGoogleButtonProps): JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className="mb-5 flex h-12 w-full items-center justify-center gap-3 border border-[#37322F]/25 text-xs font-medium tracking-[0.14em] text-[#37322F] transition-colors hover:bg-[#37322F]/[0.04] disabled:cursor-not-allowed disabled:opacity-50"
    >
      <svg width="14" height="14" viewBox="0 0 18 18" aria-hidden>
        <path
          fill="#4285F4"
          d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z"
        />
        <path
          fill="#34A853"
          d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
        />
        <path
          fill="#FBBC05"
          d="M3.964 10.707A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.707V4.961H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.039l3.007-2.332z"
        />
        <path
          fill="#EA4335"
          d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.961L3.964 7.293C4.672 5.166 6.656 3.58 9 3.58z"
        />
      </svg>
      {loading ? 'CONNECTING…' : label.toUpperCase()}
    </button>
  )
}

export function SwissDivider({ label }: { label: string }): JSX.Element {
  return (
    <div className="my-5 flex items-center gap-3">
      <div className="h-px flex-1 bg-[#37322F]/12" />
      <span className="text-[10px] font-medium tracking-[0.14em] text-[#37322F]/45 uppercase">
        {label}
      </span>
      <div className="h-px flex-1 bg-[#37322F]/12" />
    </div>
  )
}
