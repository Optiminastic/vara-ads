'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'

import { GetStartedCard } from './GetStartedCard'
import { PaymentProfileDialog } from './PaymentProfileDialog'
import { PaymentsIllustration } from './PaymentsIllustration'
import type { SavedPaymentProfile } from './types'

interface PaymentsCardProps {
  saved: SavedPaymentProfile | null
}

export function PaymentsCard({ saved }: PaymentsCardProps): React.JSX.Element {
  const [open, setOpen] = useState(false)
  return (
    <>
      <GetStartedCard
        tag="Payments"
        title="Tell us about you"
        state={saved ? 'done' : 'required'}
        illustration={<PaymentsIllustration />}
        action={
          <Button
            onClick={() => setOpen(true)}
            variant={saved ? 'outline' : 'default'}
            className="h-9 rounded-full px-5 text-xs"
          >
            {saved ? 'Edit information' : 'Enter information'}
          </Button>
        }
      />
      <PaymentProfileDialog open={open} saved={saved} onOpenChange={setOpen} />
    </>
  )
}
