import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'

import { BillingDocumentView } from '@/components/billing/BillingDocumentView'
import { PrintButton } from '@/components/billing/PrintButton'
import { BilledToSchema } from '@/components/billing/billedTo'
import { ChevronLeftIcon } from '@/icons'
import { requireAdvertiser } from '@/lib/advertiser'
import { loadBillingDocument } from '@/lib/billingData'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Receipt' }

interface Props {
  params: Promise<{ id: string }>
}

export default async function BillingDocumentPage({ params }: Props): Promise<React.JSX.Element> {
  const { id } = await params
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  // Billing is the user's (one wallet for all their accounts); a DSP account is still required.
  await requireAdvertiser(session.user.id)
  const doc = await loadBillingDocument(id, session.user.id)
  if (!doc) notFound()
  const billedTo = BilledToSchema.parse(doc.billedTo)

  return (
    <div className="flex flex-col gap-3 p-3">
      <div className="flex items-center justify-between gap-3 print:hidden">
        <Link
          href="/dashboard/billing"
          className="text-muted-foreground inline-flex items-center gap-1 text-[11px] hover:text-[#37322F]"
        >
          <ChevronLeftIcon className="size-3" aria-hidden />
          Billing
        </Link>
        <PrintButton />
      </div>
      <BillingDocumentView doc={doc} billedTo={billedTo} />
    </div>
  )
}
