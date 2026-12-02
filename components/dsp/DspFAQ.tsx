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
    question: 'What kinds of audiences can I target?',
    answer:
      'You can target by location (country, state, and city), device type (desktop, mobile, tablet), and the category of website the ad appears on.',
  },
  {
    question: 'How does reporting work?',
    answer:
      'Every served impression, click, and conversion is recorded in an append-only ledger and shown in your dashboard, with spend in ₹ — no walled-garden math, no inflated reports.',
  },
  {
    question: 'What budget do I need to start?',
    answer:
      'Campaign budgets start at ₹500. Many advertisers begin with a small test campaign to validate audiences before scaling. You can fund your ad wallet by UPI or card.',
  },
  {
    question: 'How do you keep ad fraud out?',
    answer:
      'Pre-bid filters score every request on IP, user agent, and timing anomalies. Post-event review compares traffic patterns to known fraud clusters. Invalid traffic is automatically credited back.',
  },
  {
    question: 'Can I bring my own creative?',
    answer:
      "Yes. Upload static, animated, HTML5, or video creatives in standard IAB sizes, plus native ads that match the look of the publisher's site.",
  },
  {
    question: 'How fast can I launch a campaign?',
    answer:
      'Most advertisers go from signup to a live campaign in under 30 minutes — sign up, add funds, define audience, upload creative, set bids, launch.',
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

export function DspFAQ(): React.JSX.Element {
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
            Everything you need to know before launching your first programmatic campaign on Vara.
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
