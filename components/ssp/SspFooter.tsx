import Link from 'next/link'

interface FooterLink {
  label: string
  href: string
}

interface FooterColumn {
  title: string
  links: FooterLink[]
}

const COLUMNS: FooterColumn[] = [
  {
    title: 'Publishers',
    links: [
      { label: 'Why Vara SSP', href: '/ssp' },
      { label: 'Inventory formats', href: '/ssp' },
      { label: 'Yield optimisation', href: '/ssp' },
      { label: 'Bank & UPI payouts', href: '/ssp' },
    ],
  },
  {
    title: 'Platform',
    links: [
      { label: 'For Advertisers', href: '/dsp' },
      { label: 'Documentation', href: '/' },
      { label: 'API reference', href: '/' },
      { label: 'Status', href: '/' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '/' },
      { label: 'Security', href: '/' },
      { label: 'Contact', href: '/' },
      { label: 'Early access', href: '/early-access' },
    ],
  },
]

export function SspFooter(): React.JSX.Element {
  return (
    <footer className="border-border w-full border-t">
      <div className="flex flex-col gap-10 px-4 py-12 sm:px-6 sm:py-16 md:px-12 lg:flex-row lg:gap-16">
        <div className="flex flex-col gap-4 lg:w-[320px]">
          <span className="font-sans text-xl font-semibold text-[#49423D]">Vara</span>
          <p className="max-w-[280px] font-sans text-sm leading-6 text-[#605A57]">
            Low-latency exchange. Transparent ₹ earnings. Built for Indian publishers who want more
            from their ad slots without giving up reliability.
          </p>
          <Link
            href="/ssp/sign-up"
            className="w-fit font-sans text-sm font-medium text-[#37322F] underline decoration-[#37322F]/30 underline-offset-4 transition-colors hover:decoration-[#37322F]"
          >
            Become a publisher →
          </Link>
        </div>

        <div className="grid flex-1 grid-cols-2 gap-8 sm:grid-cols-3">
          {COLUMNS.map(col => (
            <div key={col.title} className="flex flex-col gap-3">
              <span className="font-sans text-xs font-semibold tracking-wider text-[rgba(73,66,61,0.5)] uppercase">
                {col.title}
              </span>
              <ul className="flex flex-col gap-2">
                {col.links.map(link => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="font-sans text-sm font-normal text-[#49423D] transition-colors hover:text-[#37322F]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-border flex flex-col items-start justify-between gap-3 border-t px-4 py-5 sm:flex-row sm:items-center sm:px-6 md:px-12">
        <span className="font-sans text-xs text-[#605A57] sm:text-sm">
          © 2026 Vara. All rights reserved.
        </span>
        <div className="flex items-center gap-5 sm:gap-6">
          <Link
            href="/terms"
            className="font-sans text-xs text-[#605A57] transition-colors hover:text-[#37322F] sm:text-sm"
          >
            Terms
          </Link>
          <Link
            href="/privacy"
            className="font-sans text-xs text-[#605A57] transition-colors hover:text-[#37322F] sm:text-sm"
          >
            Privacy
          </Link>
          <Link
            href="/dsp"
            className="font-sans text-xs text-[#605A57] transition-colors hover:text-[#37322F] sm:text-sm"
          >
            For Advertisers
          </Link>
        </div>
      </div>
    </footer>
  )
}
