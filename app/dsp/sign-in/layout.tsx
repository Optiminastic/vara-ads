import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: { absolute: 'Sign in · Varaads DSP' },
  description: 'Varaads DSP: plan, launch and track ad campaigns, paid from a prepaid INR wallet.',
}

interface Props {
  children: React.ReactNode
}

/** Holds this page's tab title; the page itself is a client component (audit #41). */
export default function DspSignInLayout({ children }: Props): React.JSX.Element {
  return <>{children}</>
}
