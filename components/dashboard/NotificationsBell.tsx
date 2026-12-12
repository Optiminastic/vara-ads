'use client'

import { useState } from 'react'

import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useNotifications } from '@/hooks/useNotifications'
import { BellIcon } from '@/icons'

import { NotificationsList } from './NotificationsList'

/** Header bell: a dot only when something is unread; opening it marks all read (audit #37). */
export function NotificationsBell(): React.JSX.Element {
  const n = useNotifications()
  const [open, setOpen] = useState(false)
  // Keep the dots of this visit visible while the panel is open; clear them on close.
  const [shownSeenAt, setShownSeenAt] = useState(0)

  function onOpenChange(next: boolean): void {
    if (next) {
      setShownSeenAt(n.seenAt)
      n.markAllRead()
    }
    setOpen(next)
  }
  const label = n.unread > 0 ? `Notifications, ${n.unread} unread` : 'Notifications'
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger
        aria-label={label}
        className="relative flex size-7 items-center justify-center rounded-md border border-[rgba(55,50,47,0.12)] bg-white hover:border-[rgba(55,50,47,0.32)] max-md:size-11"
      >
        <BellIcon className="size-3.5" />
        {n.unread > 0 && (
          <span aria-hidden className="absolute top-1 right-1 size-1.5 rounded-full bg-[#C2410C]" />
        )}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="border-b border-[rgba(55,50,47,0.12)] px-3 py-2">
          <h2 className="text-xs font-medium text-[#37322F]">Notifications</h2>
        </div>
        <NotificationsList
          items={n.items}
          seenAt={shownSeenAt}
          failed={n.failed}
          loading={n.loading}
          onPick={() => setOpen(false)}
        />
      </PopoverContent>
    </Popover>
  )
}
