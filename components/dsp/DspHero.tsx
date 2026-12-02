import Link from 'next/link'

import { ArrowRight, Target } from 'lucide-react'

import { PageBadge } from '@/components/page-elements'

interface ProofItem {
  value: string
  label: string
}

const PROOF: ProofItem[] = [
  { value: '₹', label: 'prices in rupees' },
  { value: '<100ms', label: 'bid response target' },
  { value: 'UPI', label: 'and card payments' },
  { value: 'RTB', label: 'real-time bidding' },
]

export function DspHero(): React.JSX.Element {
  return (
    <section className="relative flex w-full flex-col items-center pt-20 pb-12 sm:pt-24 md:pt-28 lg:pt-32 lg:pb-16">
      <div className="pointer-events-none absolute top-[80px] left-1/2 z-0 -translate-x-1/2 sm:top-[120px] lg:top-[180px]">
        <img
          src="/mask-group-pattern.svg"
          alt=""
          className="h-auto w-[936px] opacity-30 mix-blend-multiply sm:w-[1404px] sm:opacity-40 lg:w-[2400px]"
          style={{ filter: 'hue-rotate(15deg) saturate(0.7) brightness(1.2)' }}
        />
      </div>

      <div className="relative z-10 flex w-full max-w-[937px] flex-col items-center gap-4 sm:gap-5">
        <PageBadge icon={<Target size={11} />} text="Demand-Side Platform · Built for India" />
        <h1 className="text-foreground max-w-[820px] px-2 text-center font-serif text-[34px] leading-[1.05] font-normal tracking-tight sm:text-[48px] sm:leading-[1.05] md:text-[60px] lg:text-[72px] lg:leading-[1.05]">
          Buy website ads across India in real time
        </h1>
        <p className="text-foreground/65 max-w-[540px] px-2 text-center font-sans text-[15px] leading-[1.55] sm:text-base">
          Run display campaigns on Indian websites through real-time bidding, targeted by location,
          device, and site category — with transparent reporting in ₹.
        </p>
      </div>

      <div className="relative z-10 mt-7 flex flex-wrap justify-center gap-3 sm:mt-8">
        <Link
          href="/dsp/sign-up"
          className="bg-primary flex h-11 items-center gap-2 rounded-full px-7 shadow-[0px_0px_0px_2.5px_rgba(255,255,255,0.08)_inset] transition-colors hover:bg-[#2A2520]"
        >
          <span className="font-sans text-[14px] leading-5 font-medium text-white">
            Start onboarding
          </span>
          <ArrowRight size={14} className="text-white" />
        </Link>
        <Link
          href="/dsp/sign-in"
          className="flex h-11 items-center rounded-full border border-[rgba(2,6,23,0.08)] bg-white px-7 shadow-[0px_1px_2px_rgba(55,50,47,0.12)] transition-colors hover:bg-[#F0EEEB]"
        >
          <span className="text-foreground font-sans text-[14px] leading-5 font-medium">
            Sign in
          </span>
        </Link>
      </div>

      <div className="relative z-10 mt-9 w-full max-w-[760px] px-4 sm:mt-12">
        <div className="border-foreground/[0.06] mx-auto flex w-fit flex-wrap items-center justify-center gap-x-6 gap-y-3 rounded-full border bg-white/60 px-5 py-3 shadow-[0_1px_2px_rgba(55,50,47,0.04)] backdrop-blur-sm sm:gap-x-9">
          {PROOF.map((item, i) => (
            <div key={item.label} className="flex items-center gap-2.5">
              {i > 0 && (
                <span className="bg-foreground/20 hidden size-1 rounded-full sm:inline-block" />
              )}
              <span className="font-mono text-[13px] font-medium text-[#37322F] tabular-nums">
                {item.value}
              </span>
              <span className="text-foreground/55 font-sans text-[12px]">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
