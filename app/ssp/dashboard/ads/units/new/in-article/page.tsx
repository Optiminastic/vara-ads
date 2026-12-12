import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { InArticleAdUnitEditor } from '@/components/ssp/inventory/InArticleAdUnitEditor'
import { requirePublisher } from '@/lib/publisher'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'New in-article ad unit' }

// ssp.varaads.com/dashboard/ads/units/new/in-article
export default async function NewInArticleAdUnitPage(): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/ssp/sign-in')
  await requirePublisher(session.user.id)
  return <InArticleAdUnitEditor />
}
