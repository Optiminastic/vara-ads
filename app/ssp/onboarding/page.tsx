import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { SspGetStartedForm } from '@/components/ssp/onboarding/SspGetStartedForm'
import { requirePublisher } from '@/lib/publisher'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Set up your site' }

export default async function SspOnboardingPage(): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/ssp/sign-in')
  const publisher = await requirePublisher(session.user.id)
  // Set-up happens once; afterwards the dashboard is home.
  if (publisher.onboardedAt) redirect('/dashboard')

  return (
    <div className="min-h-screen bg-[#FBF9F6] font-sans">
      <header className="border-b border-[rgba(55,50,47,0.08)] bg-white/70">
        <div className="mx-auto flex h-14 max-w-3xl items-center px-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-lg font-medium tracking-tight text-[#2F3037]">Varaads</span>
            <span className="border-foreground/15 text-foreground/55 rounded-full border bg-white px-2 py-0.5 text-[10px] font-medium tracking-[0.12em] uppercase">
              Publisher
            </span>
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-8 sm:py-10">
        <h1 className="mb-1.5 text-center text-[22px] font-medium tracking-tight text-[#37322F]">
          Let&apos;s get you started
        </h1>
        <p className="mb-6 text-center text-[13px] text-[#37322F]/60">
          A few details to set up your publisher account. You can add more sites later.
        </p>
        <SspGetStartedForm />
      </main>
    </div>
  )
}
