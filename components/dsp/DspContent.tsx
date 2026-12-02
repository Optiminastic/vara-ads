import { ArrowRight, BarChart3, Globe, Shield, Target, TrendingUp, Zap } from 'lucide-react'

import { DiagonalLines, PageBadge } from '@/components/page-elements'

interface FeatureItem {
  icon: React.ReactNode
  title: string
  description: string
}

interface StepItem {
  num: string
  title: string
  description: string
}

const FEATURES: FeatureItem[] = [
  {
    icon: <Target size={18} />,
    title: 'Precise audience targeting',
    description:
      'Reach people by state and city, device type, and the category of site they are reading.',
  },
  {
    icon: <Zap size={18} />,
    title: 'Sub-100ms RTB',
    description:
      'Bid in real-time auctions across every connected exchange and SSP with ML-powered pacing.',
  },
  {
    icon: <Shield size={18} />,
    title: 'Fraud protection',
    description:
      'Pre-bid filters screen every request for invalid traffic before you pay for an impression.',
  },
  {
    icon: <Globe size={18} />,
    title: 'Reach across India',
    description:
      'Run one campaign across news, entertainment, finance, education, and other Indian websites.',
  },
  {
    icon: <BarChart3 size={18} />,
    title: 'Live analytics',
    description: 'Real-time spend, CPM, CTR, and conversions — all reported in ₹.',
  },
  {
    icon: <TrendingUp size={18} />,
    title: 'Budget controls',
    description:
      'Daily caps, bid floors, frequency limits, and dayparting rules enforced at the exchange level.',
  },
]

const STEPS: StepItem[] = [
  {
    num: '01',
    title: 'Connect & onboard',
    description: 'Sign up, add your business details, and fund your ad wallet by UPI or card.',
  },
  {
    num: '02',
    title: 'Create a campaign',
    description: 'Define your audience by location, device, and site category.',
  },
  {
    num: '03',
    title: 'Set bids & budget',
    description: 'Choose CPM bids in ₹ and a daily budget; our optimizer handles real-time pacing.',
  },
  {
    num: '04',
    title: 'Launch & track',
    description: 'Go live and monitor every impression, click, and conversion in your dashboard.',
  },
]

function Explainer(): React.JSX.Element {
  return (
    <section className="border-border flex w-full flex-col items-center border-t border-b">
      <div className="flex items-center justify-center self-stretch px-4 py-10 sm:px-6 sm:py-14 md:px-24 md:py-16">
        <div className="flex w-full max-w-[640px] flex-col items-center gap-3 text-center sm:gap-4">
          <PageBadge icon={<Globe size={11} />} text="Explainer" />
          <h2 className="max-w-[560px] font-sans text-2xl leading-tight font-semibold tracking-tight text-[#49423D] sm:text-3xl md:text-4xl md:leading-[60px] lg:text-5xl">
            What is a Demand-Side Platform?
          </h2>
          <p className="font-sans text-sm leading-6 text-[#605A57] sm:text-base sm:leading-7">
            A DSP lets advertisers automatically buy digital ad inventory across multiple exchanges
            through a single console. Instead of negotiating placements one-by-one, you bid on
            impressions in real time. Vara focuses on Indian websites, with prices in ₹ and
            transparent reporting on every bid, impression, and conversion.
          </p>
        </div>
      </div>
    </section>
  )
}

function FeaturesGrid(): React.JSX.Element {
  return (
    <section className="border-border flex w-full items-start justify-center border-b">
      <DiagonalLines />
      <div className="border-border grid flex-1 grid-cols-1 border-r border-l sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f, i) => {
          const isLastInRow = (i + 1) % 3 === 0
          const isLastRow = i >= 3
          return (
            <div
              key={f.title}
              className={`border-border flex flex-col gap-3 border-b p-5 sm:p-6 md:p-8 ${
                isLastRow ? 'lg:border-b-0' : ''
              } ${i % 2 === 0 ? 'sm:border-r-border sm:border-r' : ''} ${
                !isLastInRow ? 'lg:border-r' : 'lg:border-r-0'
              }`}
            >
              <div className="border-foreground/[0.08] flex h-9 w-9 items-center justify-center rounded-lg border bg-[#FFFFFF] text-[#2F3037]">
                {f.icon}
              </div>
              <h3 className="font-sans text-base leading-tight font-semibold text-[#49423D] sm:text-[17px]">
                {f.title}
              </h3>
              <p className="font-sans text-[13px] leading-[22px] text-[#605A57] sm:text-sm">
                {f.description}
              </p>
            </div>
          )
        })}
      </div>
      <DiagonalLines />
    </section>
  )
}

function HowItWorks(): React.JSX.Element {
  return (
    <section className="border-border w-full border-b">
      <div className="border-border flex items-center justify-center self-stretch border-b px-4 py-10 sm:px-6 sm:py-14 md:px-24 md:py-16">
        <div className="flex w-full max-w-[640px] flex-col items-center gap-3 text-center sm:gap-4">
          <PageBadge icon={<ArrowRight size={11} />} text="How it works" />
          <h2 className="max-w-[560px] font-sans text-2xl leading-tight font-semibold tracking-tight text-[#49423D] sm:text-3xl md:text-4xl md:leading-[60px] lg:text-5xl">
            From signup to live in 30 minutes
          </h2>
          <p className="font-sans text-sm leading-6 text-[#605A57] sm:text-base sm:leading-7">
            Onboarding is fully self-serve. You can ship your first campaign the same day you sign
            up.
          </p>
        </div>
      </div>
      <div className="flex items-start justify-center">
        <DiagonalLines />
        <div className="border-border grid flex-1 grid-cols-1 border-r border-l sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <div
              key={step.title}
              className={`border-border flex flex-col gap-2 border-b p-5 sm:border-b-0 sm:p-6 md:p-8 ${
                i < 3 ? 'lg:border-r' : ''
              } ${i === 0 ? 'sm:border-r' : ''} ${i === 1 ? 'sm:border-r-0 lg:border-r' : ''} ${
                i === 2 ? 'sm:border-r' : ''
              } ${i < 2 ? 'sm:border-b lg:border-b-0' : ''}`}
            >
              <span className="font-mono text-xs tracking-wider text-[#828387]">{step.num}</span>
              <h3 className="font-sans text-base leading-tight font-semibold text-[#49423D]">
                {step.title}
              </h3>
              <p className="font-sans text-[13px] leading-[22px] text-[#605A57]">
                {step.description}
              </p>
            </div>
          ))}
        </div>
        <DiagonalLines />
      </div>
    </section>
  )
}

export function DspContent(): React.JSX.Element {
  return (
    <>
      <Explainer />
      <FeaturesGrid />
      <HowItWorks />
    </>
  )
}
