import {
  ArrowRight,
  Banknote,
  BarChart3,
  DollarSign,
  Layers,
  Settings2,
  Shield,
} from 'lucide-react'

import { DiagonalLines, PageBadge } from '../page-elements'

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
    icon: <DollarSign size={18} />,
    title: 'Quality advertiser demand',
    description:
      'A curated pool of vetted DSP buyers competing in real-time auctions for your inventory — pushing CPMs up.',
  },
  {
    icon: <Layers size={18} />,
    title: 'Yield optimisation',
    description:
      'Dynamic floor pricing and header bidding ensure every impression sells at peak value, automatically.',
  },
  {
    icon: <Banknote size={18} />,
    title: 'Payouts to bank or UPI',
    description:
      'Earnings are tracked in ₹ and paid to your bank account or UPI ID, with a clear statement for every period.',
  },
  {
    icon: <Shield size={18} />,
    title: 'Brand safety controls',
    description:
      'Allowlist and blocklist by advertiser category and domain — full control at the impression level.',
  },
  {
    icon: <BarChart3 size={18} />,
    title: 'Impression-level reporting',
    description:
      'Real-time dashboards showing fill rate, eCPM, revenue, and blocked requests — every event verified.',
  },
  {
    icon: <Settings2 size={18} />,
    title: 'Multi-format inventory',
    description:
      'Monetise banner, native, interstitial, and video formats across desktop and mobile web.',
  },
]

const STEPS: StepItem[] = [
  {
    num: '01',
    title: 'List your inventory',
    description: 'Connect your website and define your ad slots and site category.',
  },
  {
    num: '02',
    title: 'Set floor prices',
    description: 'Configure minimum CPMs in ₹ per placement and format to protect your yield.',
  },
  {
    num: '03',
    title: 'Receive bids',
    description: 'Vetted DSP buyers compete in real-time auctions — the highest bid wins.',
  },
  {
    num: '04',
    title: 'Get paid',
    description: 'Request a payout from ₹500 and receive it in your bank account or UPI ID.',
  },
]

function Explainer(): React.JSX.Element {
  return (
    <section className="border-border flex w-full flex-col items-center border-t border-b">
      <div className="flex items-center justify-center self-stretch px-4 py-10 sm:px-6 sm:py-14 md:px-24 md:py-16">
        <div className="flex w-full max-w-[640px] flex-col items-center gap-3 text-center sm:gap-4">
          <PageBadge icon={<Layers size={11} />} text="Explainer" />
          <h2 className="max-w-[560px] font-sans text-2xl leading-tight font-semibold tracking-tight text-[#49423D] sm:text-3xl md:text-4xl md:leading-[60px] lg:text-5xl">
            What is a Supply-Side Platform?
          </h2>
          <p className="font-sans text-sm leading-6 text-[#605A57] sm:text-base sm:leading-7">
            An SSP helps website publishers sell ad inventory programmatically. SSPs connect to
            demand — DSPs and exchanges — and run real-time auctions to find the highest-paying
            buyer for every impression. Vara tracks your earnings in ₹ and pays them to your bank
            account or UPI ID.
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
            Live in days, not months
          </h2>
          <p className="font-sans text-sm leading-6 text-[#605A57] sm:text-base sm:leading-7">
            Drop in our SDK, configure your inventory, and start earning from Indian advertisers the
            same week you sign up.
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

export function SspContent(): React.JSX.Element {
  return (
    <>
      <Explainer />
      <FeaturesGrid />
      <HowItWorks />
    </>
  )
}
