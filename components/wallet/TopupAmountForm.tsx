'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface Props {
  amount: string
  error: string | null
  busy: boolean
  onAmountChange: (value: string) => void
  onSubmit: () => void
  children?: React.ReactNode
}

export const TOPUP_FORM_ID = 'add-funds'
const PRESETS_INR = [1_000, 5_000, 10_000, 25_000] as const
const MIN_INR = 100
const MAX_INR = 500_000

/** Mirrors the server's rule; the server re-checks every amount. */
export function topupAmountError(raw: string): string | null {
  const value = Number(raw)
  if (!raw.trim() || !Number.isFinite(value)) return 'Enter an amount in rupees'
  if (!/^\d+(\.\d{1,2})?$/.test(raw.trim())) return 'Use at most two decimal places'
  if (value < MIN_INR || value > MAX_INR) return 'Top-ups must be between ₹100 and ₹5,00,000'
  return null
}

interface AmountPresetsProps {
  busy: boolean
  onAmountChange: (value: string) => void
}

function AmountPresets({ busy, onAmountChange }: AmountPresetsProps): React.JSX.Element {
  return (
    <div className="flex flex-wrap gap-2">
      {PRESETS_INR.map(p => (
        <Button
          key={p}
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => onAmountChange(String(p))}
          className="h-9 min-w-[72px] text-xs tabular-nums"
        >
          ₹{p.toLocaleString('en-IN')}
        </Button>
      ))}
    </div>
  )
}

export function TopupAmountForm({
  amount,
  error,
  busy,
  onAmountChange,
  onSubmit,
  children,
}: Props): React.JSX.Element {
  return (
    <form
      id={TOPUP_FORM_ID}
      onSubmit={e => {
        e.preventDefault()
        onSubmit()
      }}
      className="space-y-3 px-5 py-4"
    >
      <label htmlFor="topup-amount" className="text-[11px] font-medium text-[#37322F]">
        Amount (₹)
      </label>
      <Input
        id="topup-amount"
        inputMode="decimal"
        autoComplete="off"
        value={amount}
        disabled={busy}
        aria-invalid={error !== null}
        onChange={e => onAmountChange(e.target.value)}
        className="h-10 text-base tabular-nums"
      />
      <AmountPresets busy={busy} onAmountChange={onAmountChange} />
      <p className={`text-[11px] ${error ? 'text-[#B42318]' : 'text-muted-foreground'}`}>
        {error ?? 'Minimum ₹100. Card fees, if any, are shown by Razorpay before you pay.'}
      </p>
      {children}
    </form>
  )
}
