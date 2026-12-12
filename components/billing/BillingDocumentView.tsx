import type { BillingDocument } from '@prisma/client'

import { shortDateLabel } from '@/lib/dateLabel'
import { formatInr } from '@/lib/money'

import { type BilledTo, billedToLines } from './billedTo'

interface Props {
  doc: BillingDocument
  billedTo: BilledTo
}

function Row({ label, value }: { label: string; value: string }): React.JSX.Element {
  return (
    <div className="flex justify-between gap-4 py-1.5 text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-[#37322F] tabular-nums">{value}</span>
    </div>
  )
}

function DocHeader({ doc }: { doc: BillingDocument }): React.JSX.Element {
  return (
    <header className="flex items-start justify-between gap-4 border-b border-[rgba(55,50,47,0.12)] pb-4">
      <div>
        <p className="text-lg font-semibold">Varaads</p>
        <p className="text-muted-foreground text-[11px]">varaads.com</p>
      </div>
      <div className="text-right">
        <h1 className="text-base font-semibold">
          {doc.kind === 'REFUND' ? 'Refund note' : 'Payment receipt'}
        </h1>
        <p className="text-xs tabular-nums">{doc.number}</p>
      </div>
    </header>
  )
}

function DocParties({ doc, billedTo }: Props): React.JSX.Element {
  return (
    <section className="grid gap-6 py-4 sm:grid-cols-2">
      <div>
        <h2 className="text-muted-foreground text-[10px] tracking-widest uppercase">Billed to</h2>
        {billedToLines(billedTo).map(line => (
          <p key={line} className="mt-1 text-xs">
            {line}
          </p>
        ))}
      </div>
      <div>
        <Row label="Issued" value={shortDateLabel(doc.issuedAt)} />
        <Row
          label={doc.kind === 'REFUND' ? 'Refunded on' : 'Paid on'}
          value={shortDateLabel(doc.paidAt)}
        />
        {doc.reference && <Row label="Payment reference" value={doc.reference} />}
      </div>
    </section>
  )
}

function DocTotal({ doc }: { doc: BillingDocument }): React.JSX.Element {
  const refund = doc.kind === 'REFUND'
  const amount = formatInr(Number(doc.amountMicros))
  return (
    <section className="border-t border-[rgba(55,50,47,0.12)] pt-3">
      <Row
        label={refund ? 'Refunded from your ad wallet' : 'Ad wallet top-up (prepaid ad credit)'}
        value={amount}
      />
      <div className="mt-2 flex justify-between border-t border-[rgba(55,50,47,0.12)] pt-2 text-sm font-semibold">
        <span>{refund ? 'Total refunded' : 'Total paid'}</span>
        <span className="tabular-nums">{amount}</span>
      </div>
    </section>
  )
}

/** The printable receipt or refund note (audit #40). No tax is calculated on it. */
export function BillingDocumentView({ doc, billedTo }: Props): React.JSX.Element {
  return (
    <article
      data-print-root
      className="mx-auto w-full max-w-2xl rounded-xl border border-[rgba(55,50,47,0.12)] bg-white p-6 text-[#37322F] print:max-w-none print:border-0 print:p-0"
    >
      <DocHeader doc={doc} />
      <DocParties doc={doc} billedTo={billedTo} />
      <DocTotal doc={doc} />
      <p className="text-muted-foreground mt-6 text-[10px]">
        This is a payment record, not a tax invoice. No GST has been charged on it.
      </p>
    </article>
  )
}
