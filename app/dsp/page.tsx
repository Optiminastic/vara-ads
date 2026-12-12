import type { Metadata } from 'next'

import { DspCTA } from '@/components/dsp/DspCTA'
import { DspContent } from '@/components/dsp/DspContent'
import { DspFAQ } from '@/components/dsp/DspFAQ'
import { DspFooter } from '@/components/dsp/DspFooter'
import { DspHero } from '@/components/dsp/DspHero'
import { DspStats } from '@/components/dsp/DspStats'
import { MarketingNav } from '@/components/marketing-nav'

export const metadata: Metadata = {
  title: { absolute: 'Varaads DSP · Run ad campaigns from a prepaid INR wallet' },
  description: 'Varaads DSP: plan, launch and track ad campaigns, paid from a prepaid INR wallet.',
}

export default function DspPage(): React.JSX.Element {
  return (
    <div className="bg-background relative flex min-h-screen w-full flex-col items-center overflow-x-hidden">
      <MarketingNav variant="dsp" />
      <div className="relative flex w-full flex-col items-start lg:max-w-[1280px]">
        <div className="bg-border absolute top-0 left-4 z-0 h-full w-px shadow-[1px_0px_0px_white] sm:left-6 md:left-8 lg:left-0" />
        <div className="bg-border absolute top-0 right-4 z-0 h-full w-px shadow-[1px_0px_0px_white] sm:right-6 md:right-8 lg:right-0" />

        <div className="relative z-10 flex flex-col items-center gap-0 self-stretch">
          <DspHero />
          <DspContent />
          <DspStats />
          <DspFAQ />
          <DspCTA />
          <DspFooter />
        </div>
      </div>
    </div>
  )
}
