import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

export const metadata: Metadata = { title: 'Settings' }

// Old URL: kept so existing links and bookmarks still work.
export default function OldSspPage(): never {
  redirect('/dashboard/account')
}
