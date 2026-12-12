import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: { absolute: 'Sign in · Varaads SSP' },
  description: 'Varaads SSP: add your site, place ad units and get paid for your ad space.',
}

interface Props {
  children: React.ReactNode
}

/** Holds this page's tab title; the page itself is a client component (audit #41). */
export default function SspSignInLayout({ children }: Props): React.JSX.Element {
  return <>{children}</>
}
