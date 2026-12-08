'use client'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { usePaymentProfileForm } from '@/hooks/usePaymentProfileForm'
import { IdBadgeIcon } from '@/icons'

import { AccountTypeField } from './AccountTypeField'
import { PaymentAddressFields } from './PaymentAddressFields'
import type { SavedPaymentProfile } from './types'

interface PaymentProfileDialogProps {
  open: boolean
  saved: SavedPaymentProfile | null
  onOpenChange: (open: boolean) => void
}

function ProfileDialogHeader(): React.JSX.Element {
  return (
    <DialogHeader className="border-b border-[rgba(55,50,47,0.12)] bg-white px-5 py-3.5">
      <div className="flex items-center gap-1.5">
        <IdBadgeIcon className="size-4" />
        <DialogTitle className="text-[13px] font-medium tracking-tight text-[#37322F]">
          Tell us about you
        </DialogTitle>
      </div>
      <DialogDescription className="text-muted-foreground text-[11px]">
        Who gets paid and where. Use the name on your bank account or PAN.
      </DialogDescription>
    </DialogHeader>
  )
}

interface ProfileDialogFooterProps {
  saving: boolean
  onCancel: () => void
}

function ProfileDialogFooter({ saving, onCancel }: ProfileDialogFooterProps): React.JSX.Element {
  return (
    <DialogFooter className="border-t border-[rgba(55,50,47,0.12)] bg-white px-5 py-3">
      <Button
        type="button"
        variant="outline"
        className="h-9 text-xs"
        onClick={onCancel}
        disabled={saving}
      >
        Cancel
      </Button>
      <Button type="submit" className="h-9 px-5 text-xs" disabled={saving}>
        {saving ? 'Saving…' : 'Submit'}
      </Button>
    </DialogFooter>
  )
}

/** "Tell us about you": account type, payee name and address. */
export function PaymentProfileDialog({
  open,
  saved,
  onOpenChange,
}: PaymentProfileDialogProps): React.JSX.Element {
  const { draft, errors, saving, set, submit } = usePaymentProfileForm(open, saved)
  return (
    <Dialog
      open={open}
      onOpenChange={next => {
        if (!saving) onOpenChange(next)
      }}
    >
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-[560px]">
        <form
          noValidate
          onSubmit={e => {
            e.preventDefault()
            void submit().then(ok => {
              if (ok) onOpenChange(false)
            })
          }}
        >
          <ProfileDialogHeader />
          <div className="max-h-[65vh] space-y-4 overflow-y-auto px-5 py-4">
            <AccountTypeField
              value={draft.accountType}
              error={errors.accountType}
              onChange={v => set('accountType', v)}
            />
            <PaymentAddressFields draft={draft} errors={errors} set={set} />
          </div>
          <ProfileDialogFooter saving={saving} onCancel={() => onOpenChange(false)} />
        </form>
      </DialogContent>
    </Dialog>
  )
}
