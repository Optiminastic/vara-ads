'use client'

import Link from 'next/link'

import { useQuery } from '@tanstack/react-query'

import { SettingsCard } from '@/components/settings/SettingsCard'
import { FileCheckIcon } from '@/icons'
import { shortDateLabel } from '@/lib/dateLabel'
import { formatInr } from '@/lib/money'
import { listBillingDocuments } from '@/services/billing'

import type { BillingDocumentRow } from './types'

function DocumentRow({ doc }: { doc: BillingDocumentRow }): React.JSX.Element {
  const refund = doc.kind === 'REFUND'
  return (
    <li className="flex items-center justify-between gap-3 py-2 text-xs">
      <div className="min-w-0">
        <Link
          href={`/dashboard/billing/documents/${doc.id}`}
          className="font-medium text-[#37322F] hover:underline"
        >
          {doc.number}
        </Link>
        <span className="text-muted-foreground">
          {' '}
          · {refund ? 'Refund note' : 'Receipt'} · {shortDateLabel(new Date(doc.paidAt))}
        </span>
      </div>
      <span className="shrink-0 font-medium text-[#37322F] tabular-nums">
        {refund ? '−' : ''}
        {formatInr(Number(doc.amountMicros))}
      </span>
    </li>
  )
}

function DocumentsBody(): React.JSX.Element {
  const { data, isPending, isError } = useQuery({
    queryKey: ['billing-documents'],
    queryFn: listBillingDocuments,
  })
  if (isPending) return <p className="text-muted-foreground text-xs">Loading receipts…</p>
  if (isError)
    return (
      <p className="text-xs text-[#B91C1C]">Couldn&apos;t load receipts. Reload to try again.</p>
    )
  if (data.length === 0) {
    return (
      <p className="text-muted-foreground text-xs">
        No receipts yet. You get one for every completed top-up, and a refund note for every refund.
      </p>
    )
  }
  return (
    <ul className="divide-y divide-[rgba(55,50,47,0.08)]">
      {data.map(d => (
        <DocumentRow key={d.id} doc={d} />
      ))}
    </ul>
  )
}

/** Numbered receipts and refund notes, each with a printable page (audit #40). */
export function DocumentsCard(): React.JSX.Element {
  return (
    <SettingsCard
      title="Receipts"
      icon={<FileCheckIcon className="text-muted-foreground size-3.5" aria-hidden />}
    >
      <DocumentsBody />
    </SettingsCard>
  )
}
