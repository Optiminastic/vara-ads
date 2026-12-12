import { InfoField } from '@/components/settings/InfoField'
import { SettingsCard } from '@/components/settings/SettingsCard'
import { ReceiptIcon } from '@/icons'

import { EditBillingDialog } from './EditBillingDialog'
import type { BillingProfileInfo } from './types'

interface Props {
  profile: BillingProfileInfo | null
}

function addressOf(p: BillingProfileInfo): string {
  return [p.addressLine1, p.addressLine2, `${p.city}, ${p.state} ${p.postalCode}`]
    .filter(Boolean)
    .join(', ')
}

/** Who receipts are made out to, with its edit dialog (audit #40). */
export function BillingDetailsCard({ profile }: Props): React.JSX.Element {
  return (
    <SettingsCard
      title="Billing details"
      icon={<ReceiptIcon className="text-muted-foreground size-3.5" aria-hidden />}
      action={<EditBillingDialog profile={profile} />}
    >
      {profile ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <InfoField label="Legal name">{profile.legalName}</InfoField>
          <InfoField label="GSTIN">{profile.gstin ?? 'Not provided'}</InfoField>
          <InfoField label="Address">
            <span title={addressOf(profile)}>{addressOf(profile)}</span>
          </InfoField>
        </div>
      ) : (
        <p className="text-muted-foreground text-xs">
          Add your legal name, address and GSTIN (optional) to have them printed on your receipts.
        </p>
      )}
    </SettingsCard>
  )
}
