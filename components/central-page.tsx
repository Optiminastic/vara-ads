import type { ReactNode } from 'react'
import { ORIGINS } from '@/lib/hosts'

// Shared frame for the small central (varaads.com) account pages: login and
// register choosers, workspace selection, add-account confirmation, account
// security. Same visual language as the onboarding pages.

interface CentralPageProps {
  eyebrow: string
  title: string
  children: ReactNode
  wide?: boolean
}

export function CentralPage({ eyebrow, title, children, wide = false }: CentralPageProps): React.JSX.Element {
  return (
    <div className="min-h-screen bg-[#FBF9F6] font-sans">
      <div className={`${wide ? 'max-w-[760px]' : 'max-w-[560px]'} mx-auto px-4 py-10 sm:py-14`}>
        <a href={ORIGINS.central} className="text-xl font-medium text-[#2F3037] tracking-tight hover:opacity-70">
          Varaads
        </a>
        <div className="mt-10 rounded-2xl border border-foreground/[0.08] bg-white p-6 sm:p-8 shadow-[0_2px_6px_-1px_rgba(55,50,47,0.06)]">
          <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-foreground/50">{eyebrow}</span>
          <h1 className="text-[30px] font-normal font-serif text-foreground tracking-tight leading-[1.1] mt-1.5 mb-3">
            {title}
          </h1>
          {children}
        </div>
      </div>
    </div>
  )
}

interface ChoiceCardProps {
  href: string
  label: string
  title: string
  description: string
  highlighted?: boolean
}

/** One large option (e.g. "Advertiser (DSP)") in a chooser. */
export function ChoiceCard({ href, label, title, description, highlighted = false }: ChoiceCardProps): React.JSX.Element {
  const border = highlighted ? 'border-foreground/40' : 'border-foreground/[0.1]'
  return (
    <a
      href={href}
      className={`block rounded-xl border ${border} bg-white p-5 hover:border-foreground/40 hover:-translate-y-px transition-all`}
    >
      <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-foreground/45">{label}</span>
      <span className="block text-lg font-serif text-foreground mt-1">{title}</span>
      <span className="block text-sm text-foreground/55 leading-relaxed mt-1">{description}</span>
    </a>
  )
}

export const PRIMARY_BUTTON =
  'w-full h-11 px-6 rounded-full bg-primary text-white text-sm font-medium shadow-[0px_0px_0px_2.5px_rgba(255,255,255,0.08)_inset,0_8px_20px_-6px_rgba(55,50,47,0.4)] hover:bg-[#2A2520] transition-all'
