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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { openAccountDashboard } from '@/hooks/useAdvertisingAccounts'
import { BoxPlusIcon } from '@/icons'
import { createAdvertisingAccount } from '@/services/advertisers'

import { NewAccountSchema } from './types'

interface CreateAccountDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const FORM_ID = 'create-advertising-account'

interface AccountForm {
  name: string
  website: string
  error: string | null
  saving: boolean
  setName: (v: string) => void
  setWebsite: (v: string) => void
  submit: (e: React.FormEvent) => Promise<void>
}

function useAccountForm(): AccountForm {
  const [name, setNameRaw] = useState('')
  const [website, setWebsiteRaw] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const submit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    const parsed = NewAccountSchema.safeParse({ projectName: name, websiteUrl: website })
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Check the details')
      return
    }
    setSaving(true)
    try {
      // The new account becomes this sign-in's active account.
      await createAdvertisingAccount(parsed.data)
      openAccountDashboard()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create the account')
      setSaving(false)
    }
  }
  const setName = (v: string): void => {
    setNameRaw(v)
    setError(null)
  }
  const setWebsite = (v: string): void => {
    setWebsiteRaw(v)
    setError(null)
  }
  return { name, website, error, saving, setName, setWebsite, submit }
}

function AccountDialogHeader(): React.JSX.Element {
  return (
    <DialogHeader className="border-b border-[rgba(55,50,47,0.12)] bg-white px-5 py-3.5">
      <div className="flex items-center gap-1.5">
        <BoxPlusIcon className="size-4" />
        <DialogTitle className="text-[13px] font-medium tracking-tight text-[#37322F]">
          Create advertising account
        </DialogTitle>
      </div>
      <DialogDescription className="text-muted-foreground text-[11px]">
        A separate account with its own campaigns, ads, assets and integrations. It spends from your
        one shared wallet.
      </DialogDescription>
    </DialogHeader>
  )
}

interface FieldsProps {
  form: AccountForm
}

function AccountFields({ form }: FieldsProps): React.JSX.Element {
  return (
    <form id={FORM_ID} onSubmit={e => void form.submit(e)} className="space-y-3 px-5 py-4">
      <div className="space-y-1.5">
        <Label htmlFor="account-name" className="text-[10px] tracking-widest uppercase">
          Account name *
        </Label>
        <Input
          id="account-name"
          autoFocus
          value={form.name}
          maxLength={80}
          onChange={e => form.setName(e.target.value)}
          placeholder="e.g. Brand Alpha"
          className="h-9 text-xs"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="account-website" className="text-[10px] tracking-widest uppercase">
          Website (optional)
        </Label>
        <Input
          id="account-website"
          value={form.website}
          maxLength={300}
          onChange={e => form.setWebsite(e.target.value)}
          placeholder="https://"
          className="h-9 text-xs"
        />
      </div>
      {form.error && <p className="text-[11px] text-[#B91C1C]">{form.error}</p>}
    </form>
  )
}

export function CreateAccountDialog({
  open,
  onOpenChange,
}: CreateAccountDialogProps): React.JSX.Element {
  const form = useAccountForm()
  const close = (next: boolean): void => {
    if (!form.saving) onOpenChange(next)
  }
  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-[420px]">
        <AccountDialogHeader />
        <AccountFields form={form} />
        <DialogFooter className="border-t border-[rgba(55,50,47,0.12)] bg-white px-5 py-3">
          <Button
            type="button"
            variant="outline"
            className="h-9 text-xs"
            onClick={() => close(false)}
            disabled={form.saving}
          >
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} className="h-9 text-xs" disabled={form.saving}>
            {form.saving ? 'Creating…' : 'Create account'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
