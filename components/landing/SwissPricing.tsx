import Link from 'next/link'
import type { JSX } from 'react'

import { AnimatedGrid, AnimatedItem } from '@/components/landing/AnimatedGrid'

export interface Tier {
  price: string
  unit: string
  name: string
  body: string
  features: ReadonlyArray<string>
  cta: { label: string; href: string }
  recommended?: boolean
  ctaVariant?: 'default' | 'dark'
  note?: string
}

export interface SwissPricingProps {
  heading: string
  body: string
  tiers: ReadonlyArray<Tier>
  footnoteLeft?: string
  footnoteRight?: string
}

export function SwissPricing({
  heading,
  body,
  tiers,
  footnoteLeft,
  footnoteRight,
}: SwissPricingProps): JSX.Element {
  return (
    <section id="access" className="relative w-full border-t border-[#37322F]/15 py-12 md:py-20">
      <div className="grid grid-cols-12 gap-x-6">
        <div className="col-span-12 lg:col-span-7">
          <h2 className="text-2xl font-medium tracking-[-0.01em] text-[#1f40cd] uppercase md:text-3xl">
            {heading}
          </h2>
          <p className="mt-3 max-w-[520px] text-[13px] text-[#37322F]/70">{body}</p>
        </div>
      </div>

      <AnimatedGrid className="mt-12 grid grid-cols-12 gap-0">
        {tiers.map(t => (
          <AnimatedItem key={t.name} className="col-span-12 md:col-span-6 lg:col-span-3">
            <TierCard tier={t} />
          </AnimatedItem>
        ))}
      </AnimatedGrid>

      <div className="mt-6 grid grid-cols-12 gap-x-6 text-[11px] tracking-[0.14em] text-[#37322F]/55">
        {footnoteLeft && <div className="col-span-12 md:col-span-6">{footnoteLeft}</div>}
        {footnoteRight && (
          <div className="col-span-12 md:col-span-6 md:text-right">{footnoteRight}</div>
        )}
      </div>
    </section>
  )
}

function TierCard({ tier }: { tier: Tier }): JSX.Element {
  const buttonDark = tier.ctaVariant === 'dark'
  return (
    <div className="flex h-full flex-col gap-4 bg-[#1f40cd] p-4 text-white sm:gap-5 sm:p-6">
      <div className="flex items-baseline justify-between">
        <div>
          <div className="text-2xl font-medium tracking-[-0.01em] sm:text-3xl">{tier.price}</div>
          <div className="mt-1 text-[10px] tracking-[0.14em] opacity-80">{tier.unit}</div>
        </div>
        {tier.recommended && (
          <span className="text-[10px] tracking-[0.14em] opacity-90">RECOMMENDED</span>
        )}
      </div>
      <div>
        <div className="text-lg font-medium tracking-[-0.01em]">{tier.name}</div>
        <p className="mt-2 text-[13px] leading-[1.55] opacity-90">{tier.body}</p>
      </div>
      <ul className="space-y-2 text-[13px] leading-[1.45] opacity-95">
        {tier.features.map(f => (
          <li key={f} className="flex gap-2">
            <span aria-hidden>•</span>
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto space-y-3">
        {tier.note && (
          <div className="text-center text-[11px] tracking-[0.04em] opacity-80">{tier.note}</div>
        )}
        <Link
          href={tier.cta.href}
          className={`block h-10 w-full text-center text-xs leading-10 font-medium tracking-[0.08em] ${
            buttonDark ? 'bg-black text-white' : 'bg-white text-[#1f40cd]'
          }`}
        >
          {tier.cta.label.toUpperCase()}
        </Link>
      </div>
    </div>
  )
}
