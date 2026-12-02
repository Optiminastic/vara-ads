'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { CircleCheckIcon, FileDownloadIcon, TriangleWarningIcon } from '@/icons'
import { formatInr, inrToMicros, microsToInr } from '@/lib/money'
import { submitWithdrawal } from '@/services/sspPayouts'

import { MIN_PAYOUT_INR, type PublisherWalletView, WithdrawSchema } from './types'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  wallet: PublisherWalletView
}

export function WithdrawDialog({ open, onOpenChange, wallet }: Props): React.JSX.Element {
  const router = useRouter()
  const [amountInr, setAmountInr] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const amount = parseFloat(amountInr || '0')
  const amountMicros = Number.isFinite(amount) ? inrToMicros(amount) : 0
  const exceedsBalance = amountMicros > wallet.availableMicros
  const maxInr = Math.floor(microsToInr(wallet.availableMicros) * 100) / 100

  const handleSubmit = async (): Promise<void> => {
    if (submitting) return
    setError(null)
    const parsed = WithdrawSchema.safeParse({ amountInr: amount })
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid amount')
      return
    }
    if (exceedsBalance) {
      setError('Amount exceeds available balance')
      return
    }
    setSubmitting(true)
    try {
      await submitWithdrawal(parsed.data)
      router.refresh()
      onOpenChange(false)
      setAmountInr('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payout request failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-[480px]">
        <DialogHeader className="border-b border-[rgba(55,50,47,0.12)] bg-[#FFFFFF] px-5 py-3.5">
          <div className="flex items-center gap-1.5">
            <FileDownloadIcon className="size-4" />
            <DialogTitle className="text-[13px] font-medium tracking-tight text-[#37322F]">
              Request a payout
            </DialogTitle>
          </div>
          <DialogDescription className="text-muted-foreground text-[11px]">
            Minimum payout ₹{MIN_PAYOUT_INR.toLocaleString('en-IN')}. After review, the amount is
            sent to your registered bank account or UPI ID.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 p-5">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-muted-foreground text-[10px] tracking-widest uppercase">
                Amount (₹)
              </label>
              <button
                type="button"
                onClick={() => setAmountInr(maxInr.toFixed(2))}
                className="text-[10px] text-[#1E40AF] underline hover:no-underline"
              >
                Max {formatInr(wallet.availableMicros)}
              </button>
            </div>
            <div className="relative">
              <span className="text-muted-foreground absolute top-1/2 left-2.5 -translate-y-1/2 text-sm">
                ₹
              </span>
              <Input
                value={amountInr}
                onChange={e => setAmountInr(e.target.value)}
                inputMode="decimal"
                placeholder="0.00"
                className="h-9 pl-7 font-mono text-sm tabular-nums"
                disabled={submitting}
              />
            </div>
          </div>

          {amountMicros > 0 && !exceedsBalance && (
            <div className="space-y-1 rounded-md border border-dashed border-[rgba(55,50,47,0.16)] bg-[#FFFFFF] p-2.5 text-[11px]">
              <Row label="Payout amount" value={formatInr(amountMicros)} />
              <Row
                label="Balance after request"
                value={formatInr(wallet.availableMicros - amountMicros)}
              />
            </div>
          )}

          <p className="text-muted-foreground text-[11px] leading-relaxed">
            Payout requests are reviewed by our team, usually within a few business days. You can
            track the status and transfer reference in your payout history.
          </p>

          {error && (
            <div className="flex items-start gap-2 rounded-md border border-[#B91C1C]/30 bg-[#FEF2F2] p-2 text-[11px] text-[#991B1B]">
              <TriangleWarningIcon className="mt-0.5 size-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <DialogFooter className="flex-row gap-2 border-t border-[rgba(55,50,47,0.12)] bg-[#FFFFFF] px-5 py-3">
          <Badge
            variant="outline"
            className="text-muted-foreground h-5 border-[rgba(55,50,47,0.16)] bg-white/60 px-2 text-[9px] tracking-widest uppercase"
          >
            Bank / UPI transfer
          </Badge>
          <div className="ml-auto flex gap-2">
            <Button
              variant="ghost"
              className="h-7 text-xs"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => void handleSubmit()}
              disabled={submitting || amountMicros <= 0 || exceedsBalance}
              className="h-7 bg-[#37322F] text-xs text-white hover:bg-[#37322F]/90"
            >
              {submitting ? (
                'Submitting…'
              ) : (
                <>
                  <CircleCheckIcon className="size-3" />
                  Request payout
                </>
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

interface RowProps {
  label: string
  value: string
}

function Row({ label, value }: RowProps): React.JSX.Element {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-[#37322F] tabular-nums">{value}</span>
    </div>
  )
}
