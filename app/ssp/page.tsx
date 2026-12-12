import type { Metadata } from 'next'

import { MarketingNav } from '@/components/marketing-nav'
import { SspCTA } from '@/components/ssp/SspCTA'
import { SspContent } from '@/components/ssp/SspContent'
import { SspFAQ } from '@/components/ssp/SspFAQ'
import { SspFooter } from '@/components/ssp/SspFooter'
import { SspHero } from '@/components/ssp/SspHero'
import { SspStats } from '@/components/ssp/SspStats'

export const metadata: Metadata = {
  title: { absolute: 'Varaads SSP · Earn from your ad space' },
  description: 'Varaads SSP: add your site, place ad units and get paid for your ad space.',
}

export default function SspPage(): React.JSX.Element {
  return (
    <div className="bg-background relative flex min-h-screen w-full flex-col items-center overflow-x-hidden">
      <MarketingNav variant="ssp" />
      <div className="relative flex w-full flex-col items-start lg:max-w-[1280px]">
        <div className="bg-border absolute top-0 left-4 z-0 h-full w-px shadow-[1px_0px_0px_white] sm:left-6 md:left-8 lg:left-0" />
        <div className="bg-border absolute top-0 right-4 z-0 h-full w-px shadow-[1px_0px_0px_white] sm:right-6 md:right-8 lg:right-0" />

        <div className="relative z-10 flex flex-col items-center gap-0 self-stretch">
          <SspHero />
          <SspContent />
          <SspStats />
          <SspFAQ />
          <SspCTA />
          <SspFooter />
        </div>
      </div>
    </div>
  )
}
