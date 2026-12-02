import Link from 'next/link'
import type { ReactNode } from 'react'

type Variant = 'dsp' | 'ssp'

interface AuthShellProps {
  children: ReactNode
  variant?: Variant
  headline?: string
  subline?: string
  /** Backwards-compat: ignored. Old call sites passed these — they are no longer rendered. */
  quote?: string
  quoteAuthor?: string
}

interface VariantCopy {
  badge: string
  headline: string
  subline: string
  illustration: ReactNode
  footnote: ReactNode
}

const COPY: Record<Variant, VariantCopy> = {
  dsp: {
    badge: 'Advertisers',
    headline: 'Reach the audiences that actually convert.',
    subline:
      'Target by geography, device and context — pay in rupees and track every impression, click and conversion.',
    illustration: <CampaignsArtwork />,
    footnote: (
      <>
        <span className="font-mono text-[#37322F]">₹2,40,000</span>
        <span className="text-foreground/30">·</span>
        <span>Prepaid INR wallet</span>
      </>
    ),
  },
  ssp: {
    badge: 'Publishers',
    headline: 'Your inventory deserves a better clearing house.',
    subline:
      'Plug into the Vara exchange and let vetted advertisers compete for your impressions — paid out to your bank account.',
    illustration: <PayoutsArtwork />,
    footnote: (
      <>
        <span className="font-mono text-[#37322F]">+ ₹12,840</span>
        <span className="text-foreground/30">·</span>
        <span>Paid via bank transfer</span>
      </>
    ),
  },
}

export function AuthShell({
  children,
  variant = 'dsp',
  headline,
  subline,
}: AuthShellProps): React.JSX.Element {
  const copy = COPY[variant]

  return (
    <div className="min-h-screen bg-[#FBF9F6] font-sans grid lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden p-10 xl:p-14 bg-[#F4EFE7] border-r border-foreground/[0.06]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(ellipse at 30% 20%, rgba(247,201,103,0.18), transparent 55%), radial-gradient(ellipse at 80% 90%, rgba(123,201,244,0.14), transparent 55%)',
          }}
        />

        <Link
          href={variant === 'ssp' ? '/ssp' : '/dsp'}
          className="relative z-10 flex items-center gap-2 group w-fit"
        >
          <span className="text-xl font-medium tracking-tight text-[#37322F] group-hover:opacity-70 transition-opacity">
            Vara
          </span>
          <span className="text-[10px] font-medium uppercase tracking-[0.12em] border border-foreground/15 rounded-full px-2 py-0.5 bg-white/70 backdrop-blur-sm text-foreground/65">
            {copy.badge}
          </span>
        </Link>

        <div className="relative z-10 flex flex-col items-start gap-10">
          {copy.illustration}

          <div className="flex flex-col gap-4 max-w-110">
            <h2 className="text-[36px] xl:text-[44px] font-serif font-normal leading-[1.05] tracking-tight text-[#37322F]">
              {headline ?? copy.headline}
            </h2>
            <p className="text-[15px] leading-[1.55] text-foreground/60">
              {subline ?? copy.subline}
            </p>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-[12px] text-foreground/55 font-sans">
          <span className="size-1.5 rounded-full bg-[#10B981] animate-pulse" />
          {copy.footnote}
        </div>
      </div>

      <div className="relative flex items-center justify-center px-4 py-10 sm:px-8 lg:px-12">
        <div className="relative z-10 w-full max-w-100">{children}</div>
      </div>
    </div>
  )
}

interface CardRow {
  accent: string
  bg: string
  text: string
  primary: string
  secondary: string
  value: string
}

const CAMPAIGN_ROWS: CardRow[] = [
  {
    accent: '#F59E0B',
    bg: 'rgba(245,158,11,0.10)',
    text: '#92400E',
    primary: 'Diwali Sale · Q4',
    secondary: 'Live · CTR 3.4%',
    value: '2.4M imp',
  },
  {
    accent: '#0EA5E9',
    bg: 'rgba(14,165,233,0.10)',
    text: '#0C4A6E',
    primary: 'App Installs',
    secondary: 'Live · CPM ₹120',
    value: '891k imp',
  },
  {
    accent: '#10B981',
    bg: 'rgba(16,185,129,0.10)',
    text: '#064E3B',
    primary: 'Lead Generation',
    secondary: 'Today · on target',
    value: '✓ pacing',
  },
]

const AUDIENCE_ROWS: CardRow[] = [
  {
    accent: '#8B5CF6',
    bg: 'rgba(139,92,246,0.10)',
    text: '#581C87',
    primary: 'India · Mobile',
    secondary: 'Geo + device',
    value: '1.2M users',
  },
  {
    accent: '#F43F5E',
    bg: '#FFE4E6',
    text: '#BE123C',
    primary: 'Metro cities · Desktop',
    secondary: 'Geo + device',
    value: '340k users',
  },
]

const PAYOUT_TODAY: CardRow[] = [
  {
    accent: '#F59E0B',
    bg: 'rgba(245,158,11,0.10)',
    text: '#92400E',
    primary: 'homepage_top',
    secondary: 'Banner',
    value: '+ ₹12,840',
  },
  {
    accent: '#0EA5E9',
    bg: 'rgba(14,165,233,0.10)',
    text: '#0C4A6E',
    primary: 'sidebar_native',
    secondary: 'Native',
    value: '+ ₹6,120',
  },
  {
    accent: '#10B981',
    bg: 'rgba(16,185,129,0.10)',
    text: '#064E3B',
    primary: 'article_video',
    secondary: 'Video',
    value: '+ ₹39,020',
  },
]

const PAYOUT_YESTERDAY: CardRow[] = [
  {
    accent: '#8B5CF6',
    bg: 'rgba(139,92,246,0.10)',
    text: '#581C87',
    primary: 'footer_banner',
    secondary: 'Banner',
    value: '+ ₹2,485',
  },
  {
    accent: '#F43F5E',
    bg: '#FFE4E6',
    text: '#BE123C',
    primary: 'app_interstitial',
    secondary: 'Interstitial',
    value: '+ ₹10,471',
  },
]

function Row({ row }: { row: CardRow }): React.JSX.Element {
  return (
    <div className="flex h-[42px] rounded-[4px] overflow-hidden" style={{ background: row.bg }}>
      <div className="w-[2.5px] shrink-0" style={{ background: row.accent }} />
      <div className="flex-1 px-2 py-1.5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[9px] font-semibold font-sans truncate" style={{ color: row.text }}>
            {row.primary}
          </span>
          <span
            className="text-[10px] font-semibold font-mono tabular-nums shrink-0"
            style={{ color: row.text }}
          >
            {row.value}
          </span>
        </div>
        <span
          className="text-[9px] font-medium font-sans"
          style={{ color: row.text, opacity: 0.85 }}
        >
          {row.secondary}
        </span>
      </div>
    </div>
  )
}

function ArtworkCard({
  rows,
  header,
  pulse = false,
}: {
  rows: CardRow[]
  header: string
  pulse?: boolean
}): React.JSX.Element {
  return (
    <div
      className="w-[190px] bg-white rounded-[10px] p-1.5 flex flex-col gap-[3px]"
      style={{
        boxShadow: '0px 0px 0px 1px rgba(0,0,0,0.08), 0px 8px 24px -6px rgba(55,50,47,0.18)',
      }}
    >
      <div className="px-1 py-1 flex items-center justify-between">
        <span className="text-[8px] font-semibold font-sans tracking-[0.12em] uppercase text-[#605A57]">
          {header}
        </span>
        {pulse ? (
          <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
        ) : (
          <span className="w-1 h-1 rounded-full bg-[#828387]" />
        )}
      </div>
      {rows.map(r => (
        <Row key={r.primary + r.secondary} row={r} />
      ))}
    </div>
  )
}

function CampaignsArtwork(): React.JSX.Element {
  return (
    <div className="relative w-[380px] h-[270px]">
      <div className="absolute" style={{ transform: 'rotate(-5deg)', left: '8px', top: '20px' }}>
        <ArtworkCard rows={CAMPAIGN_ROWS} header="Campaigns" pulse />
      </div>
      <div className="absolute" style={{ transform: 'rotate(5deg)', left: '180px', top: '90px' }}>
        <ArtworkCard rows={AUDIENCE_ROWS} header="Audiences" />
      </div>
    </div>
  )
}

function PayoutsArtwork(): React.JSX.Element {
  return (
    <div className="relative w-[380px] h-[270px]">
      <div className="absolute" style={{ transform: 'rotate(-5deg)', left: '8px', top: '20px' }}>
        <ArtworkCard rows={PAYOUT_TODAY} header="Today" pulse />
      </div>
      <div className="absolute" style={{ transform: 'rotate(5deg)', left: '180px', top: '90px' }}>
        <ArtworkCard rows={PAYOUT_YESTERDAY} header="Yesterday" />
      </div>
    </div>
  )
}
