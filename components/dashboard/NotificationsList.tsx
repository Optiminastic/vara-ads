'use client'

import Link from 'next/link'

import { formatDistanceToNowStrict } from 'date-fns'

import { isUnread } from '@/lib/notificationsSeen'
import type { AppNotification } from '@/services/notifications'

interface Props {
  items: AppNotification[]
  seenAt: number
  failed: boolean
  loading: boolean
  onPick: () => void
}

function emptyText(failed: boolean, loading: boolean): string {
  if (failed) return "Couldn't load notifications. Try again in a minute."
  return loading ? 'Loading…' : 'No notifications in the last 30 days.'
}

function Row({
  n,
  unread,
  onPick,
}: {
  n: AppNotification
  unread: boolean
  onPick: () => void
}): React.JSX.Element {
  return (
    <li>
      <Link href={n.href} onClick={onPick} className="flex gap-2 px-3 py-2 hover:bg-[#F7F5F3]">
        <span
          aria-hidden
          className={`mt-1.5 size-1.5 shrink-0 rounded-full ${unread ? 'bg-[#C2410C]' : 'bg-transparent'}`}
        />
        <span className="min-w-0">
          <span className="block text-xs font-medium text-[#37322F]">
            {n.title}
            {unread && <span className="sr-only"> (new)</span>}
          </span>
          <span className="text-muted-foreground block text-[11px] leading-snug">{n.body}</span>
          <time dateTime={n.at} className="text-muted-foreground block text-[10px]">
            {formatDistanceToNowStrict(new Date(n.at), { addSuffix: true })}
          </time>
        </span>
      </Link>
    </li>
  )
}

/** The notifications panel body: newest first, unread ones marked with a dot. */
export function NotificationsList({
  items,
  seenAt,
  failed,
  loading,
  onPick,
}: Props): React.JSX.Element {
  if (items.length === 0) {
    return (
      <p className="text-muted-foreground px-3 py-6 text-center text-xs">
        {emptyText(failed, loading)}
      </p>
    )
  }
  return (
    <ul className="max-h-96 divide-y divide-[rgba(55,50,47,0.08)] overflow-auto">
      {items.map(n => (
        <Row key={n.id} n={n} unread={isUnread(n.at, seenAt)} onPick={onPick} />
      ))}
    </ul>
  )
}
