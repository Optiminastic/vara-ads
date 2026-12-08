import Link from 'next/link'

import { Button } from '@/components/ui/button'

import { AdsPreviewIllustration } from './AdsPreviewIllustration'
import { ConnectSiteIllustration } from './ConnectSiteIllustration'
import { GetStartedCard } from './GetStartedCard'
import { PaymentsCard } from './PaymentsCard'
import type { SavedPaymentProfile } from './types'

interface GetStartedSectionProps {
  paymentProfile: SavedPaymentProfile | null
  siteReady: boolean
}

function GetStartedHeading(): React.JSX.Element {
  return (
    <div className="mb-5 text-center">
      <h2 id="get-started" className="text-[22px] font-medium tracking-tight text-[#37322F]">
        Let&apos;s get you started
      </h2>
      <p className="mt-1 text-[13px] text-[#37322F]/60">
        Just follow the steps to start earning with ads
      </p>
    </div>
  )
}

/** SSP Home "Let's get you started": the setup steps a new publisher follows. */
export function GetStartedSection({
  paymentProfile,
  siteReady,
}: GetStartedSectionProps): React.JSX.Element {
  return (
    <section aria-labelledby="get-started" className="py-4">
      <GetStartedHeading />
      <div className="mx-auto grid max-w-5xl gap-4 md:grid-cols-3">
        <PaymentsCard saved={paymentProfile} />
        <GetStartedCard
          tag="Ads"
          title="See how ads look on your site"
          state="optional"
          illustration={<AdsPreviewIllustration />}
          action={
            <Button asChild className="h-9 rounded-full px-5 text-xs">
              <Link href="/dashboard/ads">Explore</Link>
            </Button>
          }
        />
        <GetStartedCard
          tag="Sites"
          title="Connect your site to Varaads"
          state={siteReady ? 'done' : 'required'}
          illustration={<ConnectSiteIllustration />}
          action={
            <Button asChild className="h-9 rounded-full px-5 text-xs">
              <Link href="/dashboard/sites">Let&apos;s go</Link>
            </Button>
          }
        />
      </div>
    </section>
  )
}
