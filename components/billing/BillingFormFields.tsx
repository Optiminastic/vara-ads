'use client'

import type { UseFormReturn } from 'react-hook-form'

import { ControlledInput } from '@/components/settings/ControlledInput'
import { DialogField } from '@/components/settings/DialogField'

import type { BillingForm } from './types'

interface Props {
  form: UseFormReturn<BillingForm>
}

interface FieldSpec {
  name: keyof BillingForm
  label: string
  wide?: boolean
  hint?: string
  autoComplete?: string
  placeholder?: string
  inputMode?: 'numeric'
}

const FIELDS: FieldSpec[] = [
  { name: 'legalName', label: 'Legal name', wide: true, autoComplete: 'organization' },
  {
    name: 'gstin',
    label: 'GSTIN',
    wide: true,
    hint: 'Optional. Printed on your receipts; no tax is added.',
    placeholder: '27AAPFU0939F1ZV',
  },
  { name: 'addressLine1', label: 'Address', wide: true, autoComplete: 'address-line1' },
  {
    name: 'addressLine2',
    label: 'Address line 2',
    wide: true,
    hint: 'Optional.',
    autoComplete: 'address-line2',
  },
  { name: 'city', label: 'City', autoComplete: 'address-level2' },
  { name: 'state', label: 'State', autoComplete: 'address-level1' },
  { name: 'postalCode', label: 'PIN code', autoComplete: 'postal-code', inputMode: 'numeric' },
]

/** Legal name, GSTIN and address inputs of the billing-details dialog (audit #40). */
export function BillingFormFields({ form }: Props): React.JSX.Element {
  const errors = form.formState.errors
  return (
    <div className="grid grid-cols-2 gap-3">
      {FIELDS.map(({ name, label, wide, hint, ...input }) => {
        const id = `bill-${name}`
        return (
          <div key={name} className={wide ? 'col-span-2' : ''}>
            <DialogField
              id={id}
              label={label}
              error={errors[name]?.message}
              {...(hint && { hint })}
            >
              <ControlledInput id={id} control={form.control} name={name} {...input} />
            </DialogField>
          </div>
        )
      })}
    </div>
  )
}
