import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { DisplayAdUnitEditor } from '@/components/ssp/inventory/DisplayAdUnitEditor'
import { requirePublisher } from '@/lib/publisher'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'New display ad unit' }

// ssp.varaads.com/dashboard/ads/units/new/display
export default async function NewDisplayAdUnitPage(): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/ssp/sign-in')
  await requirePublisher(session.user.id)
  return <DisplayAdUnitEditor />
}
