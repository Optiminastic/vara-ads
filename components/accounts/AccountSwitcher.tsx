'use client'

import { useState } from 'react'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAdvertisingAccounts, useSwitchAccount } from '@/hooks/useAdvertisingAccounts'
import { BoxPlusIcon, ChevronDownIcon, CircleCheckIcon } from '@/icons'

import { CreateAccountDialog } from './CreateAccountDialog'
import type { AdvertisingAccount } from './types'

interface AccountSwitcherProps {
  current: { id: string; projectName: string }
}

interface AccountItemProps {
  account: AdvertisingAccount
  current: boolean
  busy: boolean
  onPick: (id: string) => void
}

function AccountItem({ account, current, busy, onPick }: AccountItemProps): React.JSX.Element {
  return (
    <DropdownMenuItem
      onSelect={() => onPick(account.id)}
      disabled={busy}
      className="flex items-center gap-2 text-[12px]"
      aria-current={current ? 'true' : undefined}
    >
      <span className="min-w-0 flex-1 truncate">{account.projectName}</span>
      {account.isDefault && <span className="text-[9px] text-[#37322F]/50 uppercase">Default</span>}
      {current && <CircleCheckIcon className="size-3.5 shrink-0" aria-label="Current account" />}
    </DropdownMenuItem>
  )
}

interface TriggerProps {
  name: string
  switching: boolean
}

function SwitcherTrigger({ name, switching }: TriggerProps): React.JSX.Element {
  return (
    <DropdownMenuTrigger
      className="flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-[rgba(55,50,47,0.05)] max-md:min-h-11"
      aria-label={`Advertising account: ${name}. Switch account`}
    >
      <span className="min-w-0 flex-1">
        <span className="block text-[9px] font-semibold tracking-[0.12em] text-[#37322F]/40 uppercase">
          Account
        </span>
        <span className="block truncate text-[12px] font-medium text-[#37322F]">
          {switching ? 'Switching…' : name}
        </span>
      </span>
      <ChevronDownIcon className="size-3 shrink-0 opacity-60" aria-hidden />
    </DropdownMenuTrigger>
  )
}

interface AccountMenuProps {
  currentId: string
  busy: boolean
  onPick: (id: string) => void
  onCreate: () => void
}

function AccountMenu({ currentId, busy, onPick, onCreate }: AccountMenuProps): React.JSX.Element {
  const { data, isError } = useAdvertisingAccounts()
  return (
    <DropdownMenuContent align="start" className="w-60">
      <DropdownMenuLabel className="text-[10px] tracking-widest text-[#37322F]/50 uppercase">
        Advertising accounts
      </DropdownMenuLabel>
      <div className="max-h-64 overflow-y-auto">
        {(data?.advertisers ?? []).map(a => (
          <AccountItem
            key={a.id}
            account={a}
            current={a.id === currentId}
            busy={busy}
            onPick={onPick}
          />
        ))}
        {isError && (
          <p className="px-2 py-1.5 text-[11px] text-[#B91C1C]">Could not load accounts</p>
        )}
      </div>
      <DropdownMenuSeparator />
      <DropdownMenuItem onSelect={onCreate} className="flex items-center gap-2 text-[12px]">
        <BoxPlusIcon className="size-3.5" aria-hidden />
        Create advertising account
      </DropdownMenuItem>
    </DropdownMenuContent>
  )
}

/** Sidebar control: which advertising account this sign-in is working in. */
export function AccountSwitcher({ current }: AccountSwitcherProps): React.JSX.Element {
  const [creating, setCreating] = useState(false)
  const { switching, error, switchTo } = useSwitchAccount(current.id)
  return (
    <div className="shrink-0 border-b border-[rgba(55,50,47,0.08)] p-1.5">
      <DropdownMenu>
        <SwitcherTrigger name={current.projectName} switching={!!switching} />
        <AccountMenu
          currentId={current.id}
          busy={!!switching}
          onPick={id => void switchTo(id)}
          onCreate={() => setCreating(true)}
        />
      </DropdownMenu>
      {error && <p className="px-2 pt-1 text-[11px] text-[#B91C1C]">{error}</p>}
      <CreateAccountDialog open={creating} onOpenChange={setCreating} />
    </div>
  )
}
