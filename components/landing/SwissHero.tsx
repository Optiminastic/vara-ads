'use client'
import Link from 'next/link'
import type { JSX, ReactNode } from 'react'

import { motion } from 'framer-motion'

import { AnimatedItem, AnimatedStack, EASE } from '@/components/landing/AnimatedGrid'

export interface SwissHeroProps {
  eyebrow?: string
  title: ReactNode
  body: string
  primaryCta: { label: string; href: string }
  secondaryCta?: { label: string; href: string }
  meta?: string
}

const STEP_CAPS = [
  { cls: 'absolute -top-8 left-[12%] h-8 w-[14%] bg-[#1f40cd]', y0: -120, delay: 0.22 },
  { cls: 'absolute -top-10 right-[8%] h-10 w-[12%] bg-[#1f40cd]', y0: -150, delay: 0.3 },
  { cls: 'absolute -top-16 left-[40%] h-16 w-[10%] bg-[#1f40cd]', y0: -200, delay: 0.38 },
]

export function SwissHero({
  eyebrow,
  title,
  body,
  primaryCta,
  secondaryCta,
  meta,
}: SwissHeroProps): JSX.Element {
  return (
    <section className="relative w-full pt-6 pb-10 sm:pt-10 sm:pb-16">
      <div className="grid grid-cols-12 items-start gap-x-6">
        <AnimatedStack className="col-span-12 lg:col-span-7">
          {eyebrow && (
            <AnimatedItem>
              <div className="mb-5 text-[11px] tracking-[0.18em] text-[#37322F]/55">{eyebrow}</div>
            </AnimatedItem>
          )}
          <AnimatedItem>
            <h1 className="text-[32px] leading-[0.95] font-medium tracking-[-0.01em] text-[#1f40cd] uppercase sm:text-[40px] md:text-[48px] lg:text-[56px]">
              {title}
            </h1>
          </AnimatedItem>
          <AnimatedItem>
            <p className="mt-5 max-w-[440px] text-[13px] leading-[1.55] text-[#37322F]/80">
              {body}
            </p>
          </AnimatedItem>
          <AnimatedItem>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={primaryCta.href}
                className="inline-flex h-10 items-center bg-[#1f40cd] px-5 text-xs font-medium tracking-[0.08em] text-white transition-opacity hover:opacity-90"
              >
                {primaryCta.label.toUpperCase()}
              </Link>
              {secondaryCta && (
                <Link
                  href={secondaryCta.href}
                  className="inline-flex h-10 items-center border border-[#1f40cd] px-5 text-xs font-medium tracking-[0.08em] text-[#1f40cd] transition-colors hover:bg-[#1f40cd]/5"
                >
                  {secondaryCta.label.toUpperCase()}
                </Link>
              )}
            </div>
          </AnimatedItem>
          {meta && (
            <AnimatedItem>
              <div className="mt-10 text-[11px] tracking-[0.14em] text-[#37322F]/55">{meta}</div>
            </AnimatedItem>
          )}
        </AnimatedStack>

        <motion.div
          className="relative col-span-12 mt-8 hidden min-h-[220px] sm:block lg:col-span-5 lg:mt-0 lg:min-h-[420px]"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.75, delay: 0.14, ease: EASE }}
        >
          <SteppedShape />
        </motion.div>
      </div>

      {/* Step caps drop in from above, main bar rises to meet them — fires when scrolled into view */}
      <motion.div
        className="relative mt-24 sm:mt-20 lg:mt-16"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '0px 0px -80px 0px' }}
      >
        {STEP_CAPS.map(cap => (
          <motion.div
            key={cap.cls}
            className={cap.cls}
            variants={{
              hidden: { y: cap.y0 },
              show: { y: 0, transition: { duration: 0.55, delay: cap.delay, ease: EASE } },
            }}
          />
        ))}
        <motion.div
          className="h-[180px] w-full bg-[#1f40cd] sm:h-[240px] md:h-[320px]"
          variants={{
            hidden: { opacity: 0, y: 56 },
            show: { opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.48, ease: EASE } },
          }}
        />
      </motion.div>
    </section>
  )
}

function SteppedShape(): JSX.Element {
  return (
    <svg
      viewBox="0 0 320 320"
      className="absolute top-0 right-0 ml-auto h-full w-full max-w-[440px]"
      preserveAspectRatio="xMaxYMin meet"
      aria-hidden
    >
      <path
        d="M 60 40 L 100 40 L 100 80 L 60 80 Z
           M 160 0 L 320 0 L 320 220 L 220 220 L 220 180 L 180 180 L 180 140 L 160 140 Z"
        fill="#1f40cd"
      />
    </svg>
  )
}
