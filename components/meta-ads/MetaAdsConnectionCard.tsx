'use client'

import Link from 'next/link'

import { DisconnectGoogleAdsButton } from '@/components/google-ads/DisconnectGoogleAdsButton'
import { SettingsCard } from '@/components/settings/SettingsCard'
import { Button } from '@/components/ui/button'
import { useMetaAdsActions, useMetaAdsStatus } from '@/hooks/useMetaAds'
import { NavChannelPerformanceIcon } from '@/icons'

import { MetaAdsAccountRow } from './MetaAdsAccountRow'
import type { MetaAdsStatus } from './types'

type Actions = ReturnType<typeof useMetaAdsActions>

interface PartProps {
  status: MetaAdsStatus
  actions: Actions
}

function busyOf(a: Actions): boolean {
  return [a.connect, a.disconnect, a.refresh, a.toggle, a.importNow].some(m => m.isPending)
}

/** "Reconnect by 15 Feb 2027": Meta access lasts about 60 days. */
function expiryLabel(iso: string | null | undefined): string | null {
  if (!iso) return null
  const d = new Date(iso).toLocaleDateString('en-IN', {
    dateStyle: 'medium',
    timeZone: 'Asia/Kolkata',
  })
  return `Meta access lasts until ${d}; reconnect then to keep importing.`
}

function NotConnected({ actions }: { actions: Actions }): React.JSX.Element {
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="text-muted-foreground text-xs">
        Connect your Facebook account to copy your Meta (Facebook and Instagram) campaigns, ad sets,
        ads and the last 30 days of results into Varaads. Varaads only asks to read your ads: it
        never changes or creates anything on Meta.
      </p>
      <Button
        size="sm"
        className="h-8 text-xs"
        disabled={busyOf(actions)}
        onClick={() => actions.connect.mutate()}
      >
        Connect Meta Ads
      </Button>
    </div>
  )
}

function AccountList({ status, actions }: PartProps): React.JSX.Element {
  if (status.accounts.length === 0) {
    return (
      <p className="text-muted-foreground text-xs">
        No ad accounts found for this Facebook login. If you use Business Manager, make sure this
        login has access to the ad account, then press Find accounts.
      </p>
    )
  }
  return (
    <ul className="divide-y divide-[rgba(55,50,47,0.08)]">
      {status.accounts.map(a => (
        <MetaAdsAccountRow
          key={a.id}
          account={a}
          busy={busyOf(actions)}
          onToggle={on => actions.toggle.mutate({ id: a.id, on })}
          onImport={() => actions.importNow.mutate(a.id)}
        />
      ))}
    </ul>
  )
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
          {status.connection?.metaUserName ?? 'your Facebook account'}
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
        <DisconnectGoogleAdsButton
          busy={busy}
          platform="Meta Ads"
          onConfirm={() => actions.disconnect.mutate()}
        />
      </div>
    </div>
  )
}

function Connected({ status, actions }: PartProps): React.JSX.Element {
  const active = status.connection?.status === 'ACTIVE'
  const expiry = active ? expiryLabel(status.connection?.tokenExpiresAt) : null
  return (
    <div className="flex flex-col gap-3">
      <ConnectedHeader status={status} actions={actions} />
      {!active && <ReconnectNotice status={status} actions={actions} />}
      <AccountList status={status} actions={actions} />
      <p className="text-muted-foreground text-[11px]">
        Switched-on accounts refresh about twice a day. {expiry}{' '}
        <Link href="/dashboard/meta-ads" className="underline underline-offset-2">
          View imported campaigns
        </Link>
      </p>
    </div>
  )
}

function Body(): React.JSX.Element {
  const { data, isPending, isError } = useMetaAdsStatus()
  const actions = useMetaAdsActions()
  if (isPending) return <p className="text-muted-foreground text-xs">Loading…</p>
  if (isError)
    return <p className="text-xs text-[#B91C1C]">Couldn’t load Meta Ads. Reload to try again.</p>
  if (!data.configured && !data.connection) {
    return <p className="text-muted-foreground text-xs">Meta Ads import isn’t available yet.</p>
  }
  return data.connection ? (
    <Connected status={data} actions={actions} />
  ) : (
    <NotConnected actions={actions} />
  )
}

/** Connect Meta Ads and choose which ad accounts to import (read-only). */
export function MetaAdsConnectionCard(): React.JSX.Element {
  return (
    <SettingsCard
      title="Meta Ads (Facebook and Instagram)"
      icon={<NavChannelPerformanceIcon className="text-muted-foreground size-3.5" aria-hidden />}
    >
      <Body />
    </SettingsCard>
  )
}
