import type { Metadata } from 'next'

// A plain title here would drop the parent's "· Varaads SSP" suffix for pages below it.
export const metadata: Metadata = {
  title: { template: '%s · Varaads SSP', default: 'Payouts' },
}

interface Props {
  children: React.ReactNode
}

/** Sets this section's tab title (audit #41). */
export default function PayoutsLayout({ children }: Props): React.JSX.Element {
  return <>{children}</>
}
