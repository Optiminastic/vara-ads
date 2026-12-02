import { headers } from 'next/headers'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { SspOnboardingFlow } from '@/components/ssp/onboarding/SspOnboardingFlow'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export default async function SspOnboardingPage(): Promise<React.JSX.Element> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect('/ssp/sign-in')

  // Resume the wizard at step 3 if the publisher has already submitted steps
  // 1 + 2 (we keyed off primaryUrl, since it's the only required field that
  // step 2 fills in) and has a starter placement. Otherwise start fresh.
  const publisher = await prisma.publisher.findUnique({
    where: { userId: session.user.id },
    include: {
      placements: {
        orderBy: { createdAt: 'asc' },
        take: 1,
        select: { id: true, width: true, height: true, format: true },
      },
    },
  })
  const resumePlacement =
    publisher?.primaryUrl && publisher.placements[0] ? publisher.placements[0] : null

  return (
    <div className="relative min-h-screen bg-[#FBF9F6] font-sans">
      <div className="relative z-10 mx-auto max-w-[640px] px-4 py-10 sm:py-14">
        <Link href="/" className="group mb-10 flex w-fit items-center gap-2">
          <span className="text-xl font-medium tracking-tight text-[#2F3037] transition-opacity group-hover:opacity-70">
            Varaads
          </span>
          <span className="text-foreground/55 border-foreground/15 rounded-full border bg-white px-2 py-0.5 text-[10px] font-medium tracking-[0.12em] uppercase">
            Publisher
          </span>
        </Link>

        <header className="mb-10 flex items-start gap-5">
          <div className="border-foreground/[0.08] hidden size-12 shrink-0 items-center justify-center rounded-xl border bg-white shadow-[0_2px_6px_-1px_rgba(55,50,47,0.06)] sm:flex">
            <span className="text-[18px]">💸</span>
          </div>
          <div>
            <span className="text-foreground/50 font-mono text-[10px] tracking-[0.2em] uppercase">
              Publisher onboarding
            </span>
            <h1 className="text-foreground mt-1.5 mb-2 font-serif text-[32px] leading-[1.1] font-normal tracking-tight sm:text-[36px]">
              List your inventory
            </h1>
            <p className="text-foreground/60 max-w-[480px] text-sm leading-relaxed">
              A couple of details so we can match advertiser demand to your ad slots, set up your ₹
              earnings, and drop the SDK into your site.
            </p>
          </div>
        </header>

        <SspOnboardingFlow
          initial={{
            siteName: publisher?.siteName ?? session.user.name ?? '',
            primaryUrl: publisher?.primaryUrl ?? '',
          }}
          resumePlacement={resumePlacement}
        />
      </div>
    </div>
  )
}
