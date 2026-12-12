'use client'

import { useEffect, useState } from 'react'

import { useQuery } from '@tanstack/react-query'

import { isUnread, readSeenAt, writeSeenAt } from '@/lib/notificationsSeen'
import { type AppNotification, listNotifications } from '@/services/notifications'

interface Notifications {
  items: AppNotification[]
  seenAt: number
  unread: number
  failed: boolean
  loading: boolean
  markAllRead: () => void
}

/** The bell's items, refreshed every minute, and which of them are unread. */
export function useNotifications(): Notifications {
  const { data, isError, isPending } = useQuery({
    queryKey: ['notifications'],
    queryFn: listNotifications,
    refetchInterval: 60_000,
  })
  // Read after mount: localStorage isn't available during server rendering.
  const [seenAt, setSeenAt] = useState<number | null>(null)
  useEffect(() => setSeenAt(readSeenAt()), [])

  const items = data ?? []
  const unread = seenAt === null ? 0 : items.filter(n => isUnread(n.at, seenAt)).length

  function markAllRead(): void {
    const now = Date.now()
    writeSeenAt(now)
    setSeenAt(now)
  }
  return { items, seenAt: seenAt ?? 0, unread, failed: isError, loading: isPending, markAllRead }
}
