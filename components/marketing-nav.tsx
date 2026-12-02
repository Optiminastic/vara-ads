'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

import { Menu, X } from 'lucide-react'

interface MarketingNavProps {
  variant: 'dsp' | 'ssp'
}

export function MarketingNav({ variant }: MarketingNavProps): React.JSX.Element {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = (): void => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const isDsp = variant === 'dsp'
  const config = {
    badge: isDsp ? 'DSP' : 'SSP',
    crossHref: isDsp ? '/ssp' : '/dsp',
    crossLabel: isDsp ? 'SSP' : 'DSP',
    signInHref: isDsp ? '/dsp/sign-in' : '/ssp/sign-in',
    signUpHref: isDsp ? '/dsp/sign-up' : '/ssp/sign-up',
    signUpLabel: isDsp ? 'Start as Advertiser' : 'Start as Publisher',
  }

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-foreground/[0.07] border-b bg-[#F7F5F3]/90 shadow-[0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-xl'
          : 'bg-transparent'
      }`}
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 items-center justify-between gap-6 sm:h-16">
          <Link href="/" className="group flex shrink-0 items-center gap-2.5">
            <span className="font-sans text-lg font-medium text-[#2F3037] transition-opacity group-hover:opacity-70 sm:text-xl">
              Vara
            </span>
            <span className="text-foreground/50 border-foreground/[0.12] hidden items-center rounded-full border px-2 py-0.5 text-[9px] font-medium tracking-[0.14em] uppercase sm:inline-flex">
              {config.badge}
            </span>
          </Link>

          <nav className="hidden flex-1 items-center gap-0.5 md:flex">
            {[
              { label: 'Home', href: '/' },
              { label: config.crossLabel, href: config.crossHref },
            ].map(link => (
              <Link
                key={link.label}
                href={link.href}
                className="text-foreground/60 hover:text-foreground hover:bg-foreground/[0.04] group relative rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors"
              >
                {link.label}
                <span className="bg-foreground/20 absolute right-3 bottom-1 left-3 h-px origin-left scale-x-0 transition-transform duration-200 group-hover:scale-x-100" />
              </Link>
            ))}
          </nav>

          <div className="hidden shrink-0 items-center gap-2 md:flex">
            <Link
              href={config.signInHref}
              className="text-foreground/70 hover:text-foreground border-foreground/[0.09] rounded-full border bg-white px-4 py-[7px] text-[13px] font-medium shadow-[0px_1px_2px_rgba(55,50,47,0.08)] transition-all hover:bg-[#F0EEEB]"
            >
              Log in
            </Link>
            <Link
              href={config.signUpHref}
              className="bg-primary rounded-full px-4 py-[7px] text-[13px] font-medium text-white shadow-[0px_0px_0px_2px_rgba(255,255,255,0.1)_inset,0px_1px_3px_rgba(55,50,47,0.25)] transition-all hover:bg-[#2A2520]"
            >
              {config.signUpLabel}
            </Link>
          </div>

          <button
            className="text-foreground/65 hover:bg-foreground/[0.06] hover:text-foreground flex h-9 w-9 items-center justify-center rounded-xl transition-colors md:hidden"
            onClick={() => setMobileOpen(p => !p)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out md:hidden ${
          mobileOpen ? 'max-h-64 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="border-foreground/[0.06] border-t bg-[#F7F5F3]/95 backdrop-blur-xl">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-0.5 px-4 py-3 sm:px-6">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="text-foreground/65 hover:text-foreground hover:bg-foreground/[0.04] rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors"
            >
              Home
            </Link>
            <Link
              href={config.crossHref}
              onClick={() => setMobileOpen(false)}
              className="text-foreground/65 hover:text-foreground hover:bg-foreground/[0.04] rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors"
            >
              {config.crossLabel}
            </Link>
            <div className="bg-foreground/[0.06] my-1.5 h-px" />
            <div className="flex gap-2 pb-1">
              <Link
                href={config.signInHref}
                onClick={() => setMobileOpen(false)}
                className="text-foreground bg-foreground/[0.05] hover:bg-foreground/[0.09] flex h-10 flex-1 items-center justify-center rounded-full text-[13px] font-medium transition-colors"
              >
                Log in
              </Link>
              <Link
                href={config.signUpHref}
                onClick={() => setMobileOpen(false)}
                className="bg-primary flex h-10 flex-1 items-center justify-center rounded-full text-[13px] font-medium text-white shadow-[0px_0px_0px_2px_rgba(255,255,255,0.1)_inset] transition-colors hover:bg-[#2A2520]"
              >
                Get started
              </Link>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
