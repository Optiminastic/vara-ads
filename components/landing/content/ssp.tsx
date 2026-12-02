import type { SwissFooterProps } from '@/components/landing/SwissFooter'
import type { SwissHeroProps } from '@/components/landing/SwissHero'
import type { SwissHighlightsProps } from '@/components/landing/SwissHighlights'
import type { SwissModulesProps } from '@/components/landing/SwissModules'
import type { SwissNavProps } from '@/components/landing/SwissNav'
import type { SwissPricingProps } from '@/components/landing/SwissPricing'
import type { SwissSummitProps } from '@/components/landing/SwissSummit'

export const NAV: SwissNavProps = {
  brand: { label: 'VARA · SSP', href: '/ssp' },
  brandLogo: { src: '/VaraAd.png', alt: 'Vara SSP', width: 1080, height: 1080 },
  items: [
    { label: 'OVERVIEW', href: '#overview' },
    { label: 'INVENTORY', href: '#inventory' },
    { label: 'FLOORS', href: '#floors' },
    { label: 'PAYOUTS', href: '#payouts' },
    { label: 'TRUST', href: '#trust' },
    { label: 'MAIN SITE', href: '/' },
    { label: 'DSP', href: '/dsp' },
    { label: 'DOCS', href: '#docs' },
  ],
  cta: { label: 'SIGN IN', href: '/ssp/sign-in' },
}

export const HERO: SwissHeroProps = {
  eyebrow: 'SUPPLY-SIDE · PUBLISHER CONSOLE',
  title: (
    <>
      Monetise your website,
      <br />
      get paid in ₹
    </>
  ),
  body: 'The Vara SSP helps Indian publishers sell their website ad slots through real-time bidding — with floor prices in ₹, transparent reporting, and payouts to your bank account or UPI ID.',
  primaryCta: { label: 'Create account', href: '/ssp/sign-up' },
  secondaryCta: { label: 'Sign in', href: '/ssp/sign-in' },
  meta: '',
}

export const SUMMIT: SwissSummitProps = {
  heading: 'A publisher console built for trust',
  pillars: [
    { title: 'Floor prices in ₹', sub: 'Per placement CPM' },
    { title: 'Fraud-scored demand', sub: 'Trust-weighted auctions' },
    { title: 'Bank / UPI payouts', sub: 'Every rupee on the ledger' },
  ],
  watermark: 'SSP',
  stats: [
    {
      number: '1',
      label: 'Inventory',
      body: 'Sites, placements, and formats with deterministic IDs. Floors and pacing tracked at every level.',
      link: { label: 'Inventory model', href: '#inventory' },
    },
    {
      number: '2',
      label: 'Auctions',
      body: 'Demand is trust-scored before it bids. Floors and frequency caps are enforced in the bidder path.',
      link: { label: 'Auction model', href: '#floors' },
    },
    {
      number: '3',
      label: 'Payouts',
      body: 'Earnings are tracked in ₹ and paid to your bank account or UPI ID after review. Every payout carries a reference against the ledger.',
      link: { label: 'Payouts', href: '#payouts' },
    },
  ],
}

export const HIGHLIGHTS: SwissHighlightsProps = {
  eyebrow: 'CONSOLE PREVIEW',
  heading: 'What you ship from the SSP',
  body: 'A publisher console for the work that actually pays: managing inventory, tuning floors, and getting paid against an auditable trail.',
  badge: 'ALL SURFACES',
  items: [
    { title: 'Inventory', caption: 'PLACEMENTS', swatch: 'muted' },
    { title: 'Floors', caption: 'AUCTIONS', swatch: 'primary' },
    { title: 'Payouts', caption: 'EARNINGS', swatch: 'dark' },
    { title: 'Trust', caption: 'REPUTATION', swatch: 'primary' },
  ],
}

export const MODULES: SwissModulesProps = {
  eyebrow: 'PUBLISHER WORKFLOWS',
  heading: 'Surfaces in the SSP',
  body: 'Every screen is paired to a publisher motion — from listing inventory to clearing payouts and protecting reputation.',
  modules: [
    {
      eyebrow: 'Sites, placements, formats',
      title: 'INVENTORY',
      body: 'Model your network as deterministic placements and formats. Floors and pacing scoped to each node.',
      location: 'PLANNING SURFACE',
      tags: ['Placements', 'Formats', 'Pacing'],
    },
    {
      eyebrow: 'Floors & curves',
      title: 'FLOORS',
      body: 'Floor prices in ₹ CPM per placement and format. Tune them without leaving the screen.',
      location: 'AUCTION SURFACE',
      tags: ['Floors', 'Curves', 'Trust'],
    },
    {
      eyebrow: 'Bank & UPI payouts',
      title: 'PAYOUTS',
      body: 'Request a payout from ₹500 and receive it in your bank account or UPI ID. Every payout maps back to your earnings on the ledger.',
      location: 'EARNINGS SURFACE',
      tags: ['Statements', 'Bank / UPI', 'Ledger'],
      variant: 'dark',
    },
    {
      eyebrow: 'Score & defend',
      title: 'TRUST',
      body: 'Reputation signals for sites and placements. Block bad demand and protect your floors before they get bid.',
      location: 'REPUTATION SURFACE',
      tags: ['Scoring', 'Blocks', 'Audit'],
    },
  ],
}

export const PRICING: SwissPricingProps = {
  heading: 'SSP plans',
  body: 'Self-serve listing with finance-grade statements. Pricing scales with monthly cleared revenue.',
  tiers: [
    {
      price: '₹0',
      unit: 'SANDBOX',
      name: 'STARTER',
      body: 'List placements in a sandbox. Inspect floors, the receipts, and the trust signals against synthetic demand.',
      features: ['Sandbox placements', 'Synthetic demand', 'Read-only payout view'],
      cta: { label: 'Start sandbox', href: '/ssp/sign-up' },
    },
    {
      price: '3%',
      unit: 'OF CLEARED REVENUE',
      name: 'STUDIO',
      body: 'For independent publishers and creators clearing real revenue.',
      features: ['Live floors & pacing', 'Payouts to bank or UPI', 'Monthly statements'],
      cta: { label: 'Buy Studio', href: '/ssp/sign-up' },
    },
    {
      price: '2%',
      unit: 'OF CLEARED REVENUE',
      name: 'NETWORK',
      body: 'For multi-site networks. Tenant scoping, role separation, and per-site payouts.',
      features: ['Multi-site tenants', 'Per-site reporting', 'Audit-ready exports'],
      cta: { label: 'Buy Network', href: '/ssp/sign-up' },
      recommended: true,
      ctaVariant: 'dark',
    },
    {
      price: 'Custom',
      unit: 'ENTERPRISE',
      name: 'ENTERPRISE',
      body: 'For publishers with finance-grade reporting needs. Custom payout schedule and reserved capacity.',
      features: [
        'Reserved auction capacity',
        'Custom payout schedule',
        'Dedicated success engineer',
      ],
      cta: { label: 'Talk to sales', href: 'mailto:ssp@vara.exchange' },
      note: 'Quotes shaped per program',
    },
  ],
  footnoteLeft: 'PAYOUTS IN ₹ TO BANK OR UPI · MINIMUM ₹500',
  footnoteRight: 'EMAIL SSP@VARA.EXCHANGE FOR A WALKTHROUGH',
}

export const FOOTER: SwissFooterProps = {
  brand: 'Vara · SSP',
  brandLogo: { src: '/VaraAds.png', alt: 'Varaads', width: 1080, height: 1080 },
  blurb:
    'Supply-side console for the Vara exchange. List your ad slots, set floor prices in ₹, and get paid to your bank or UPI against a transparent trail.',
  meta: 'SSP CONSOLE · LIVE 2026',
  columns: [
    {
      title: 'SELL',
      links: [
        { label: 'Inventory', href: '#inventory' },
        { label: 'Floors', href: '#floors' },
        { label: 'Payouts', href: '#payouts' },
        { label: 'Trust', href: '#trust' },
      ],
    },
    {
      title: 'ACCOUNT',
      links: [
        { label: 'Sign in', href: '/ssp/sign-in' },
        { label: 'Sign up', href: '/ssp/sign-up' },
        { label: 'Docs', href: '#docs' },
        { label: 'Contact', href: 'mailto:ssp@vara.exchange' },
      ],
    },
  ],
  legal: {
    copyright: '© 2026 VARA EXCHANGE · SSP@VARA.EXCHANGE',
    links: [
      { label: 'TERMS', href: '#terms' },
      { label: 'PRIVACY', href: '#privacy' },
      { label: 'PAYOUTS', href: '#payouts' },
    ],
  },
  newsletterHeading: 'Get the publisher brief',
  newsletterBody: 'Monthly notes on floors, trust scoring, and payouts — written for publishers.',
}
