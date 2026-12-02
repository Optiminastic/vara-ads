import { Activity, Globe2, Timer, TrendingUp } from 'lucide-react'

import { DiagonalLines, PageBadge } from '../page-elements'

interface StatItem {
  icon: React.ReactNode
  value: string
  label: string
  description: string
}

const STATS: StatItem[] = [
  {
    icon: <TrendingUp size={18} />,
    value: '₹ CPM',
    label: 'Your floor prices',
    description:
      'Set minimum CPMs in rupees per placement so every impression sells at a price you accept.',
  },
  {
    icon: <Activity size={18} />,
    value: 'RTB',
    label: 'Competitive auctions',
    description:
      'Header-bidding plus our curated DSP pool keeps your inventory monetized at near-saturation.',
  },
  {
    icon: <Timer size={18} />,
    value: '₹500',
    label: 'Minimum payout',
    description:
      'Request a payout once you reach ₹500; it is sent to your bank account or UPI ID after review.',
  },
  {
    icon: <Globe2 size={18} />,
    value: 'Vetted',
    label: 'Advertiser demand',
    description:
      'A vetted, growing pool of advertisers competing for every impression on your site.',
  },
]

export function SspStats(): React.JSX.Element {
  return (
    <section className="border-border w-full border-b">
      <div className="border-border flex items-center justify-center self-stretch border-b px-4 py-10 sm:px-6 sm:py-14 md:px-24 md:py-16">
        <div className="flex w-full max-w-[640px] flex-col items-center gap-3 text-center sm:gap-4">
          <PageBadge icon={<TrendingUp size={11} />} text="Platform capabilities" />
          <h2 className="max-w-[560px] font-sans text-2xl leading-tight font-semibold tracking-tight text-[#49423D] sm:text-3xl md:text-4xl md:leading-[60px] lg:text-5xl">
            Numbers publishers can rely on
          </h2>
          <p className="font-sans text-sm leading-6 text-[#605A57] sm:text-base sm:leading-7">
            What you get from the Vara exchange — transparent, in ₹, and built for Indian websites.
          </p>
        </div>
      </div>
      <div className="flex items-start justify-center">
        <DiagonalLines />
        <div className="border-border grid flex-1 grid-cols-1 border-r border-l sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((stat, i) => (
            <div
              key={stat.label}
              className={`border-border flex flex-col gap-3 border-b p-5 sm:border-b-0 sm:p-6 md:p-8 ${
                i < 3 ? 'lg:border-r' : ''
              } ${i === 0 ? 'sm:border-r' : ''} ${i === 1 ? 'sm:border-r-0 lg:border-r' : ''} ${
                i === 2 ? 'sm:border-r' : ''
              } ${i < 2 ? 'sm:border-b lg:border-b-0' : ''}`}
            >
              <div className="border-foreground/[0.08] flex h-9 w-9 items-center justify-center rounded-lg border bg-[#FFFFFF] text-[#2F3037]">
                {stat.icon}
              </div>
              <div className="font-serif text-3xl leading-none font-normal tracking-tight text-[#37322F] sm:text-4xl">
                {stat.value}
              </div>
              <h3 className="font-sans text-sm leading-tight font-semibold text-[#49423D] sm:text-[15px]">
                {stat.label}
              </h3>
              <p className="font-sans text-[13px] leading-[20px] text-[#605A57]">
                {stat.description}
              </p>
            </div>
          ))}
        </div>
        <DiagonalLines />
      </div>
    </section>
  )
}
