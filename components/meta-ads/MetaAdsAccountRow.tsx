'use client'

import { syncedLabel } from '@/components/google-ads/format'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'

import type { MetaAdsAccountRow as Row } from './types'

const STATUS: Record<string, string | null> = {
  ACTIVE: null,
  DISABLED: 'disabled by Meta',
  UNPAID: 'payment due on Meta',
  IN_REVIEW: 'in review at Meta',
  CLOSED: 'closed',
}

interface Props {
  account: Row
  busy: boolean
  onToggle: (on: boolean) => void
  onImport: () => void
}

function AccountMeta({ account }: { account: Row }): React.JSX.Element {
  const tags = [
    `act_${account.accountId}`,
    account.currencyCode,
    account.businessName,
    STATUS[account.accountStatus] ?? (account.accountStatus === 'ACTIVE' ? null : 'not active'),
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

/** One Meta ad account: include it in imports, and import it now. */
export function MetaAdsAccountRow({ account, busy, onToggle, onImport }: Props): React.JSX.Element {
  const switchId = `meta-${account.id}`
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
