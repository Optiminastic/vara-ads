'use client'

import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'

import { customerIdLabel, syncedLabel } from './format'
import type { GoogleAdsAccountRow as Row } from './types'

interface Props {
  account: Row
  busy: boolean
  onToggle: (on: boolean) => void
  onImport: () => void
}

function AccountMeta({ account }: { account: Row }): React.JSX.Element {
  const tags = [
    customerIdLabel(account.customerId),
    account.currencyCode,
    account.viaManager ? 'via manager account' : null,
    account.isTestAccount ? 'test account' : null,
  ].filter(Boolean)
  return (
    <div className="min-w-0">
      <p className="truncate text-xs font-medium text-[#37322F]">{account.name}</p>
      <p className="text-muted-foreground text-[11px]">{tags.join(' · ')}</p>
      {account.importEnabled && (
        <p className="text-muted-foreground text-[11px]">
          {syncedLabel(account.lastSyncedAt)}
          {account.lastSyncedAt ? ` · ${account.campaignCount} campaigns` : ''}
        </p>
      )}
      {account.lastSyncError && (
        <p className="text-[11px] text-[#B91C1C]">Last import failed: {account.lastSyncError}</p>
      )}
    </div>
  )
}

/** One Google Ads account: include it in imports, and import it now. */
export function GoogleAdsAccountRow({
  account,
  busy,
  onToggle,
  onImport,
}: Props): React.JSX.Element {
  const switchId = `gads-${account.id}`
  return (
    <li className="flex items-center justify-between gap-3 py-2.5">
      <AccountMeta account={account} />
      <div className="flex shrink-0 items-center gap-2">
        {account.importEnabled && (
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-[11px]"
            disabled={busy}
            onClick={onImport}
          >
            Import now
          </Button>
        )}
        <label htmlFor={switchId} className="sr-only">
          Import {account.name}
        </label>
        <Switch
          id={switchId}
          checked={account.importEnabled}
          disabled={busy}
          onCheckedChange={onToggle}
        />
      </div>
    </li>
  )
}
