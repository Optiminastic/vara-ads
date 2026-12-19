import type { ReactNode } from 'react'

import { CentralPage } from '@/components/central-page'
import { LEGAL_UPDATED, PRIVACY_CONTACT_EMAIL } from '@/lib/legal'

interface LegalPageProps {
  eyebrow: string
  title: string
  children: ReactNode
}

/** Frame for the public legal pages on varaads.com. */
export function LegalPage({ eyebrow, title, children }: LegalPageProps): React.JSX.Element {
  return (
    <CentralPage eyebrow={eyebrow} title={title} wide>
      <p className="text-foreground/50 text-xs">Last updated {LEGAL_UPDATED}</p>
      <div className="text-foreground/75 mt-6 space-y-7 text-sm leading-relaxed">{children}</div>
      <nav className="border-foreground/[0.08] mt-10 flex gap-5 border-t pt-5 text-sm">
        <a href="/privacy" className="text-foreground/60 underline-offset-4 hover:underline">
          Privacy Policy
        </a>
        <a href="/data-deletion" className="text-foreground/60 underline-offset-4 hover:underline">
          Data deletion
        </a>
      </nav>
    </CentralPage>
  )
}

interface LegalSectionProps {
  title: string
  children: ReactNode
}

export function LegalSection({ title, children }: LegalSectionProps): React.JSX.Element {
  return (
    <section>
      <h2 className="text-foreground mb-2 font-serif text-lg">{title}</h2>
      <div className="space-y-2">{children}</div>
    </section>
  )
}

export function LegalList({ items }: { items: string[] }): React.JSX.Element {
  return (
    <ul className="list-disc space-y-1 pl-5">
      {items.map(item => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

/** How to reach us: the mailbox when one is set, otherwise the in-app route. */
export function ContactLine(): React.JSX.Element {
  if (PRIVACY_CONTACT_EMAIL) {
    return (
      <p>
        Write to{' '}
        <a
          href={`mailto:${PRIVACY_CONTACT_EMAIL}`}
          className="text-foreground underline underline-offset-4"
        >
          {PRIVACY_CONTACT_EMAIL}
        </a>
        . We answer within 30 days.
      </p>
    )
  }
  return <p>A privacy contact address will be listed here shortly.</p>
}
