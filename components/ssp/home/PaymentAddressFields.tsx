import type { PaymentProfileForm } from '@/hooks/usePaymentProfileForm'

import { ProfileTextField } from './ProfileTextField'
import { StateField } from './StateField'

type PaymentAddressFieldsProps = Pick<PaymentProfileForm, 'draft' | 'errors' | 'set'>

function NameAndStreetFields({ draft, errors, set }: PaymentAddressFieldsProps): React.JSX.Element {
  const org = draft.accountType === 'ORGANIZATION'
  return (
    <>
      <ProfileTextField
        id="pp-name"
        label={org ? 'Organization name' : 'Full name'}
        value={draft.name}
        error={errors.name}
        inputProps={{ autoComplete: org ? 'organization' : 'name' }}
        onChange={v => set('name', v)}
      />
      <ProfileTextField
        id="pp-line1"
        label="Address line 1"
        value={draft.addressLine1}
        error={errors.addressLine1}
        inputProps={{
          autoComplete: 'address-line1',
          placeholder: 'House / flat no., street',
        }}
        onChange={v => set('addressLine1', v)}
      />
      <ProfileTextField
        id="pp-line2"
        label="Address line 2"
        optional
        value={draft.addressLine2}
        error={errors.addressLine2}
        inputProps={{ autoComplete: 'address-line2', placeholder: 'Area, landmark' }}
        onChange={v => set('addressLine2', v)}
      />
    </>
  )
}

function CityPostalFields({ draft, errors, set }: PaymentAddressFieldsProps): React.JSX.Element {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <ProfileTextField
        id="pp-city"
        label="City"
        value={draft.city}
        error={errors.city}
        inputProps={{ autoComplete: 'address-level2' }}
        onChange={v => set('city', v)}
      />
      <ProfileTextField
        id="pp-pin"
        label="Postal code"
        value={draft.postalCode}
        error={errors.postalCode}
        inputProps={{
          autoComplete: 'postal-code',
          inputMode: 'numeric',
          maxLength: 6,
          placeholder: '6-digit PIN',
        }}
        onChange={v => set('postalCode', v)}
      />
    </div>
  )
}

function StatePhoneFields({ draft, errors, set }: PaymentAddressFieldsProps): React.JSX.Element {
  return (
    <>
      <StateField value={draft.state} error={errors.state} onChange={v => set('state', v)} />
      <ProfileTextField
        id="pp-phone"
        label="Phone number"
        optional
        value={draft.phone}
        error={errors.phone}
        inputProps={{
          autoComplete: 'tel',
          inputMode: 'tel',
          placeholder: '+91 98765 43210',
        }}
        onChange={v => set('phone', v)}
      />
    </>
  )
}

/** "Name and address" block of the payment profile dialog. */
export function PaymentAddressFields({
  draft,
  errors,
  set,
}: PaymentAddressFieldsProps): React.JSX.Element {
  return (
    <div className="space-y-3 rounded-lg border border-[rgba(55,50,47,0.1)] bg-[#FBFAF8] p-3.5">
      <p className="text-muted-foreground text-[10px] font-semibold tracking-widest uppercase">
        Name and address
      </p>
      <NameAndStreetFields draft={draft} errors={errors} set={set} />
      <CityPostalFields draft={draft} errors={errors} set={set} />
      <StatePhoneFields draft={draft} errors={errors} set={set} />
    </div>
  )
}
