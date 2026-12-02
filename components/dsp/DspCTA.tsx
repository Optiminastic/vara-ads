import Link from 'next/link'

import { ArrowUpRight } from 'lucide-react'

interface CampaignRow {
  accent: string
  bg: string
  text: string
  label: string
  meta: string
  value: string
}

const CARD_ONE: CampaignRow[] = [
  {
    accent: '#F59E0B',
    bg: 'rgba(245,158,11,0.10)',
    text: '#92400E',
    label: 'Festive Sale · Q4',
    meta: 'Live · CTR 3.4%',
    value: '2.4M imp',
  },
  {
    accent: '#0EA5E9',
    bg: 'rgba(14,165,233,0.10)',
    text: '#0C4A6E',
    label: 'Mumbai · Mobile',
    meta: 'Live · CPM ₹45',
    value: '891k imp',
  },
  {
    accent: '#10B981',
    bg: 'rgba(16,185,129,0.10)',
    text: '#064E3B',
    label: 'Finance readers',
    meta: 'Today · on target',
    value: '✓ pacing',
  },
]

const CARD_TWO: CampaignRow[] = [
  {
    accent: '#8B5CF6',
    bg: 'rgba(139,92,246,0.10)',
    text: '#581C87',
    label: 'Finance sites · Desktop',
    meta: 'Targeting',
    value: 'Example audience',
  },
  {
    accent: '#F43F5E',
    bg: '#FFE4E6',
    text: '#BE123C',
    label: 'Karnataka · Mobile',
    meta: 'Targeting',
    value: 'Example audience',
  },
]

function CampaignRowItem({ row }: { row: CampaignRow }): React.JSX.Element {
  return (
    <div className="flex h-[42px] overflow-hidden rounded-[4px]" style={{ background: row.bg }}>
      <div className="w-[2.5px] shrink-0" style={{ background: row.accent }} />
      <div className="flex flex-1 flex-col justify-between px-2 py-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate font-sans text-[9px] font-semibold" style={{ color: row.text }}>
            {row.label}
          </span>
          <span
            className="shrink-0 font-mono text-[10px] font-semibold tabular-nums"
            style={{ color: row.text }}
          >
            {row.value}
          </span>
        </div>
        <span
          className="font-sans text-[9px] font-medium"
          style={{ color: row.text, opacity: 0.85 }}
        >
          {row.meta}
        </span>
      </div>
    </div>
  )
}

interface CampaignCardProps {
  rows: CampaignRow[]
  header: string
  pulse?: boolean
}

function CampaignCard({ rows, header, pulse = false }: CampaignCardProps): React.JSX.Element {
  return (
    <div
      className="flex w-[180px] flex-col gap-[3px] rounded-[10px] bg-white p-1.5"
      style={{ boxShadow: '0px 0px 0px 1px rgba(0,0,0,0.08), 0px 6px 14px rgba(0,0,0,0.08)' }}
    >
      <div className="flex items-center justify-between px-1 py-1">
        <span className="font-sans text-[8px] font-semibold tracking-[0.12em] text-[#605A57] uppercase">
          {header}
        </span>
        {pulse ? (
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#10B981]" />
        ) : (
          <span className="h-1 w-1 rounded-full bg-[#828387]" />
        )}
      </div>
      {rows.map(r => (
        <CampaignRowItem key={r.label} row={r} />
      ))}
    </div>
  )
}

function CampaignsIllustration(): React.JSX.Element {
  return (
    <div className="relative flex h-[280px] w-[360px] items-center justify-center">
      <div className="absolute" style={{ transform: 'rotate(-5deg)', left: '10px', top: '20px' }}>
        <CampaignCard rows={CARD_ONE} header="Campaigns" pulse />
      </div>
      <div className="absolute" style={{ transform: 'rotate(5deg)', right: '10px', top: '90px' }}>
        <CampaignCard rows={CARD_TWO} header="Audiences" />
      </div>
    </div>
  )
}

export function DspCTA(): React.JSX.Element {
  return (
    <section className="border-border bg-background w-full border-b">
      <div className="grid grid-cols-1 items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 md:px-12 md:py-24 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col gap-6 lg:col-span-7">
          <span className="font-mono text-xs tracking-[0.2em] text-[#605A57] uppercase">
            dsp · advertiser signup
          </span>
          <h2 className="font-serif text-[34px] leading-[1.05] font-normal tracking-tight text-[#37322F] sm:text-[44px] md:text-[56px]">
            Reach the audiences that
            <br className="hidden md:block" /> actually convert.
          </h2>
          <p className="max-w-[540px] font-sans text-base leading-[1.6] text-[#605A57] lg:text-[17px]">
            Skip the walled gardens. Target Indian website visitors by location, device, and site
            category — and see every impression you paid for in transparent ₹ reports.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href="/dsp/sign-up"
              className="group bg-primary inline-flex h-12 items-center gap-2 rounded-full pr-5 pl-6 text-white shadow-[0px_0px_0px_2.5px_rgba(255,255,255,0.08)_inset] transition-colors hover:bg-[#2A2520]"
            >
              <span className="font-sans text-sm font-semibold">Launch your first campaign</span>
              <ArrowUpRight
                size={16}
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
            <Link
              href="/ssp"
              className="font-sans text-sm text-[#605A57] underline decoration-[#605A57]/30 underline-offset-4 transition-colors hover:text-[#37322F] hover:decoration-[#37322F]"
            >
              Selling inventory instead?
            </Link>
          </div>
        </div>

        <div className="flex w-full justify-center lg:col-span-5 lg:justify-end">
          <CampaignsIllustration />
        </div>
      </div>
    </section>
  )
}
