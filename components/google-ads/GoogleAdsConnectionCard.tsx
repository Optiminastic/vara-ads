'use client'

import Link from 'next/link'

import { SettingsCard } from '@/components/settings/SettingsCard'
import { Button } from '@/components/ui/button'
import { useGoogleAdsActions, useGoogleAdsStatus } from '@/hooks/useGoogleAds'
import { NavChannelPerformanceIcon } from '@/icons'

import { DisconnectGoogleAdsButton } from './DisconnectGoogleAdsButton'
import { DiscoveryNote } from './DiscoveryNote'
import { GoogleAdsAccountRow } from './GoogleAdsAccountRow'
import type { GoogleAdsStatus } from './types'

type Actions = ReturnType<typeof useGoogleAdsActions>

function busyOf(a: Actions): boolean {
  return [a.connect, a.disconnect, a.refresh, a.toggle, a.importNow].some(m => m.isPending)
}

function NotConnected({ actions }: { actions: Actions }): React.JSX.Element {
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="text-muted-foreground text-xs">
        Connect your Google account to copy your Google Ads campaigns, ad groups, ads, images and
        the last 30 days of results into Varaads. Varaads only reads: it never changes or creates
        anything in Google Ads.
      </p>
      <Button
        size="sm"
        className="h-8 text-xs"
        disabled={busyOf(actions)}
        onClick={() => actions.connect.mutate()}
      >
        Connect Google Ads
      </Button>
    </div>
  )
}

function AccountList({
  status,
  actions,
}: {
  status: GoogleAdsStatus
  actions: Actions
}): React.JSX.Element {
  const note = status.connection?.status === 'ACTIVE' ? status.connection.lastError : null
  if (status.accounts.length === 0) {
    return note ? (
      <DiscoveryNote note={note} />
    ) : (
      <p className="text-muted-foreground text-xs">
        No Google Ads accounts found for this Google login. Create one in Google Ads, then press
        Find accounts.
      </p>
    )
  }
  return (
    <>
      <DiscoveryNote note={note} />
      <ul className="divide-y divide-[rgba(55,50,47,0.08)]">
        {status.accounts.map(a => (
          <GoogleAdsAccountRow
            key={a.id}
            account={a}
            busy={busyOf(actions)}
            onToggle={on => actions.toggle.mutate({ id: a.id, on })}
            onImport={() => actions.importNow.mutate(a.id)}
          />
        ))}
      </ul>
    </>
  )
}

interface PartProps {
  status: GoogleAdsStatus
  actions: Actions
}

function ReconnectNotice({ status, actions }: PartProps): React.JSX.Element {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#B91C1C]/25 bg-[#B91C1C]/5 px-3 py-2">
      <p className="text-xs text-[#991B1B]">{status.connection?.lastError}</p>
      <Button
        size="sm"
        className="h-7 text-[11px]"
        disabled={busyOf(actions)}
        onClick={() => actions.connect.mutate()}
      >
        Reconnect
      </Button>
    </div>
  )
}

function ConnectedHeader({ status, actions }: PartProps): React.JSX.Element {
  const busy = busyOf(actions)
  const reconnect = status.connection?.status === 'NEEDS_RECONNECT'
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="text-xs text-[#37322F]">
        Connected as{' '}
        <span className="font-medium">
          {status.connection?.googleEmail ?? 'your Google account'}
        </span>
      </p>
      <div className="flex items-center gap-1">
        <Button
          size="sm"
          variant="outline"
          className="h-7 text-[11px]"
          disabled={busy || reconnect}
          onClick={() => actions.refresh.mutate()}
        >
          Find accounts
        </Button>
        <DisconnectGoogleAdsButton busy={busy} onConfirm={() => actions.disconnect.mutate()} />
      </div>
    </div>
  )
}

function Connected({ status, actions }: PartProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-3">
      <ConnectedHeader status={status} actions={actions} />
      {status.connection?.status === 'NEEDS_RECONNECT' && (
        <ReconnectNotice status={status} actions={actions} />
      )}
      <AccountList status={status} actions={actions} />
      <p className="text-muted-foreground text-[11px]">
        Switched-on accounts refresh about twice a day.{' '}
        <Link href="/dashboard/google-ads" className="underline underline-offset-2">
          View imported campaigns
        </Link>
      </p>
    </div>
  )
}

function Body(): React.JSX.Element {
  const { data, isPending, isError } = useGoogleAdsStatus()
  const actions = useGoogleAdsActions()
  if (isPending) return <p className="text-muted-foreground text-xs">Loading…</p>
  if (isError)
    return <p className="text-xs text-[#B91C1C]">Couldn’t load Google Ads. Reload to try again.</p>
  if (!data.configured && !data.connection) {
    return <p className="text-muted-foreground text-xs">Google Ads import isn’t available yet.</p>
  }
  return data.connection ? (
    <Connected status={data} actions={actions} />
  ) : (
    <NotConnected actions={actions} />
  )
}

/** Connect Google Ads and choose which accounts to import (read-only). */
export function GoogleAdsConnectionCard(): React.JSX.Element {
  return (
    <SettingsCard
      title="Google Ads"
      icon={<NavChannelPerformanceIcon className="text-muted-foreground size-3.5" aria-hidden />}
    >
      <Body />
    </SettingsCard>
  )
}
