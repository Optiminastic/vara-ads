'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'

import { zodResolver } from '@hookform/resolvers/zod'

import { EditButton } from '@/components/settings/EditButton'
import { SettingsDialog } from '@/components/settings/SettingsDialog'
import { useSaveAndRefresh } from '@/hooks/useSaveAndRefresh'
import { saveBillingProfile } from '@/services/billing'

import { BillingFormFields } from './BillingFormFields'
import {
  type BillingForm,
  BillingFormSchema,
  type BillingFormValues,
  type BillingProfileInfo,
} from './types'

const FORM_ID = 'edit-billing-form'

interface Props {
  profile: BillingProfileInfo | null
}

const FIELDS = [
  'legalName',
  'gstin',
  'addressLine1',
  'addressLine2',
  'city',
  'state',
  'postalCode',
] as const satisfies readonly (keyof BillingForm)[]

function formValues(p: BillingProfileInfo | null): BillingForm {
  const entries = FIELDS.map(k => [k, p?.[k] ?? ''] as const)
  return Object.fromEntries(entries) as BillingForm
}

/** "Edit" on the billing-details card, and the dialog that saves it (audit #40). */
export function EditBillingDialog({ profile }: Props): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const { saving, error, save, reset } = useSaveAndRefresh(saveBillingProfile)
  const form = useForm<BillingForm, unknown, BillingFormValues>({
    resolver: zodResolver(BillingFormSchema),
    defaultValues: formValues(profile),
  })

  function onOpenChange(next: boolean): void {
    if (next) {
      form.reset(formValues(profile))
      reset()
    }
    setOpen(next)
  }

  async function onSubmit(values: BillingFormValues): Promise<void> {
    if (await save(values)) setOpen(false)
  }

  return (
    <>
      <EditButton
        label={profile ? 'Edit billing details' : 'Add billing details'}
        onClick={() => onOpenChange(true)}
      />
      <SettingsDialog
        open={open}
        onOpenChange={onOpenChange}
        title="Billing details"
        description="Who your receipts are made out to. Receipts already issued keep the details they had."
        formId={FORM_ID}
        saving={saving}
        error={error}
      >
        <form id={FORM_ID} noValidate onSubmit={e => void form.handleSubmit(onSubmit)(e)}>
          <BillingFormFields form={form} />
        </form>
      </SettingsDialog>
    </>
  )
}
