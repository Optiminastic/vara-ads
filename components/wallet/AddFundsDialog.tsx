'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useWalletTopup } from '@/hooks/useWalletTopup'
import { WalletIcon } from '@/icons'

import { TOPUP_FORM_ID, TopupAmountForm, topupAmountError } from './TopupAmountForm'
import { TopupStatus } from './TopupStatus'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
}

function payLabelFor(busy: boolean, error: string | null, amount: string): string {
  if (busy) return 'Processing…'
  if (error) return 'Pay'
  return `Pay ₹${Number(amount).toLocaleString('en-IN')}`
}

function AddFundsHeader(): React.JSX.Element {
  return (
    <DialogHeader className="border-b border-[rgba(55,50,47,0.12)] bg-white px-5 py-3.5">
      <div className="flex items-center gap-1.5">
        <WalletIcon className="size-4" />
        <DialogTitle className="text-[13px] font-medium tracking-tight text-[#37322F]">
          Add funds to your ad wallet
        </DialogTitle>
      </div>
      <DialogDescription className="text-muted-foreground text-[11px]">
        Pay by UPI, card or net banking through Razorpay. Funds are usable for ads right away.
      </DialogDescription>
    </DialogHeader>
  )
}

interface AddFundsFooterProps {
  done: boolean
  busy: boolean
  payDisabled: boolean
  payLabel: string
  onClose: () => void
}

function AddFundsFooter({
  done,
  busy,
  payDisabled,
  payLabel,
  onClose,
}: AddFundsFooterProps): React.JSX.Element {
  return (
    <DialogFooter className="border-t border-[rgba(55,50,47,0.12)] bg-white px-5 py-3">
      {done ? (
        <Button className="h-9 text-xs" onClick={onClose}>
          Done
        </Button>
      ) : (
        <>
          <Button variant="ghost" className="h-9 text-xs" disabled={busy} onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={TOPUP_FORM_ID}
            disabled={payDisabled}
            className="h-9 bg-[#37322F] text-xs text-white hover:bg-[#37322F]/90"
          >
            {payLabel}
          </Button>
        </>
      )}
    </DialogFooter>
  )
}

export function AddFundsDialog({ open, onOpenChange }: Props): React.JSX.Element {
  const [amount, setAmount] = useState('5000')
  const { state, start, reset } = useWalletTopup()
  const error = topupAmountError(amount)
  const busy = state.status === 'working'
  const close = (next: boolean): void => {
    if (busy) return
    if (!next) reset()
    onOpenChange(next)
  }
  // Razorpay renders its own full-screen window; our modal overlay would sit
  // on top of it and block clicks, so step aside while checkout is open.
  const inCheckout = state.status === 'working' && state.step === 'checkout'

  return (
    <Dialog open={open && !inCheckout} onOpenChange={close}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-[440px]">
        <AddFundsHeader />
        {state.status === 'done' ? (
          <TopupStatus state={state} />
        ) : (
          <TopupAmountForm
            amount={amount}
            error={error}
            busy={busy}
            onAmountChange={setAmount}
            onSubmit={() => void (error ? null : start(Number(amount)))}
          >
            <TopupStatus state={state} />
          </TopupAmountForm>
        )}
        <AddFundsFooter
          done={state.status === 'done'}
          busy={busy}
          payDisabled={busy || error !== null}
          payLabel={payLabelFor(busy, error, amount)}
          onClose={() => close(false)}
        />
      </DialogContent>
    </Dialog>
  )
}
