import { z } from 'zod'

import { apiFetch } from '@/lib/apiFetch'

const NotificationSchema = z.object({
  id: z.string(),
  kind: z.enum(['deposit', 'deposit_failed', 'refund', 'campaign_ended']),
  title: z.string(),
  body: z.string(),
  at: z.string(),
  href: z.string(),
})
const ListSchema = z.object({ notifications: z.array(NotificationSchema) })
export type AppNotification = z.infer<typeof NotificationSchema>

/** The last 30 days of wallet and campaign events, newest first (audit #37). */
export async function listNotifications(): Promise<AppNotification[]> {
  const res = await apiFetch('/api/notifications', { cache: 'no-store' })
  if (!res.ok) throw new Error(`Notifications failed: ${res.status}`)
  return ListSchema.parse(await res.json()).notifications
}
