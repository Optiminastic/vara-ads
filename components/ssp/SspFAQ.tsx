'use client'

import { useState } from 'react'

import { HelpCircle } from 'lucide-react'

import { PageBadge } from '@/components/page-elements'

interface FAQItem {
  question: string
  answer: string
}

const FAQ_ITEMS: FAQItem[] = [
  {
    question: 'What kinds of inventory can I monetize on Vara?',
    answer:
      'Websites on desktop and mobile. We support banner, native, interstitial, and video formats. If you can drop in a JS SDK or call our serving endpoint, you can monetise.',
  },
  {
    question: 'How do payouts work?',
    answer:
      'Earnings accumulate in ₹ in an append-only ledger and roll into periodic statements. Once your available balance reaches ₹500 you can request a payout; after review it is sent to your bank account or UPI ID with a transfer reference.',
  },
  {
    question: 'Will I need to give up my existing ad partners?',
    answer:
      "No. Vara runs alongside your existing stack as another demand source. Use header bidding to mediate, and we'll only win when our bids are the highest — pure incremental yield.",
  },
  {
    question: 'How are brand safety and fraud handled?',
    answer:
      'Every DSP buyer is vetted before joining the pool. You get allowlist/blocklist controls by category and domain. Pre-bid filters and post-event scoring catch IP, agent, and timing anomalies before payout.',
  },
  {
    question: 'What does it take to integrate?',
    answer:
      'Most publishers go live in under a week: install the SDK or wire the OpenRTB endpoint, define your slots, set floor prices in ₹, and request payouts to your bank or UPI. We provide integration support throughout.',
  },
  {
    question: 'Are there minimum traffic requirements?',
    answer:
      'We onboard publishers across all sizes, but inventory quality is reviewed during onboarding. Sites with consistent human traffic and clear content categorization will be approved fastest.',
  },
]

function ChevronDownIcon({ className }: { className?: string }): React.JSX.Element {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="m6 9 6 6 6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function SspFAQ(): React.JSX.Element {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  const toggle = (i: number): void => {
    setOpenIndex(prev => (prev === i ? null : i))
  }

  return (
    <section className="border-border w-full border-b">
      <div className="flex flex-col gap-8 px-4 py-12 sm:px-6 sm:py-16 md:px-12 md:py-20 lg:flex-row lg:gap-16">
        <div className="flex w-full flex-col gap-4 lg:w-[360px]">
          <PageBadge icon={<HelpCircle size={11} />} text="FAQ" />
          <h2 className="font-sans text-3xl leading-tight font-semibold tracking-tight text-[#49423D] sm:text-4xl lg:text-5xl">
            Questions, answered
          </h2>
          <p className="font-sans text-sm leading-6 text-[#605A57] sm:text-base">
            Everything you need to know before connecting your website to Vara demand.
          </p>
        </div>

        <div className="flex flex-1 flex-col">
          {FAQ_ITEMS.map((item, i) => {
            const isOpen = openIndex === i
            return (
              <div key={item.question} className="border-b border-[rgba(73,66,61,0.16)]">
                <button
                  type="button"
                  onClick={() => toggle(i)}
                  className="flex w-full items-center justify-between gap-5 px-1 py-5 text-left transition-opacity hover:opacity-80 sm:px-3"
                  aria-expanded={isOpen}
                >
                  <span className="flex-1 font-sans text-base leading-6 font-medium text-[#49423D] sm:text-[17px]">
                    {item.question}
                  </span>
                  <ChevronDownIcon
                    className={`h-5 w-5 shrink-0 text-[#49423D]/60 transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : 'rotate-0'
                    }`}
                  />
                </button>
                <div
                  className={`overflow-hidden transition-all duration-300 ease-in-out ${
                    isOpen ? 'max-h-60 opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <p className="px-1 pb-5 font-sans text-sm leading-6 text-[#605A57] sm:px-3 sm:text-[15px]">
                    {item.answer}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
