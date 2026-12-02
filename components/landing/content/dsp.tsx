import type { SwissFooterProps } from '@/components/landing/SwissFooter'
import type { SwissHeroProps } from '@/components/landing/SwissHero'
import type { SwissHighlightsProps } from '@/components/landing/SwissHighlights'
import type { SwissModulesProps } from '@/components/landing/SwissModules'
import type { SwissNavProps } from '@/components/landing/SwissNav'
import type { SwissPricingProps } from '@/components/landing/SwissPricing'
import type { SwissSummitProps } from '@/components/landing/SwissSummit'

export const NAV: SwissNavProps = {
  brand: { label: 'VARA · DSP', href: '/dsp' },
  brandLogo: { src: '/VaraAd.png', alt: 'Vara DSP', width: 1080, height: 1080 },
  items: [
    { label: 'OVERVIEW', href: '#overview' },
    { label: 'BIDDING', href: '#bidding' },
    { label: 'TARGETING', href: '#targeting' },
    { label: 'BUDGETS', href: '#budgets' },
    { label: 'REPORTING', href: '#reporting' },
    { label: 'MAIN SITE', href: '/' },
    { label: 'SSP', href: '/ssp' },
    { label: 'DOCS', href: '#docs' },
  ],
  cta: { label: 'SIGN IN', href: '/dsp/sign-in' },
}

export const HERO: SwissHeroProps = {
  eyebrow: 'DEMAND-SIDE · BUYER CONSOLE',
  title: (
    <>
      Spend with precision,
      <br />
      report with clarity
    </>
  ),
  body: 'The Vara DSP lets advertisers run display campaigns on Indian websites — real-time bidding, targeting by location, device, and site category, and transparent reporting in ₹.',
  primaryCta: { label: 'Create account', href: '/dsp/sign-up' },
  secondaryCta: { label: 'Sign in', href: '/dsp/sign-in' },
  meta: 'PRICES IN ₹ · SUB-100MS BIDS · PAY BY UPI OR CARD',
}

export const SUMMIT: SwissSummitProps = {
  heading: 'A buyer console built for the bid window',
  pillars: [
    { title: 'Deterministic bidder', sub: 'Precomputed targeting' },
    { title: 'Conversion tracking', sub: 'Clicks to outcomes' },
    { title: 'Auditable spend', sub: 'Per-line ledger receipts' },
  ],
  watermark: 'DSP',
  stats: [
    {
      number: '1',
      label: 'Bidder',
      body: 'Bidding service co-located with the exchange. Hot cache for line items, creatives, and frequency caps.',
      link: { label: 'How it bids', href: '#bidding' },
    },
    {
      number: '2',
      label: 'Targeting',
      body: 'State and city, device type, and site category — composable per campaign and ad group.',
      link: { label: 'Targeting model', href: '#targeting' },
    },
    {
      number: '3',
      label: 'Receipts',
      body: 'Every winning bid is recorded in an append-only ledger and charged to your prepaid ₹ wallet, topped up by UPI or card.',
      link: { label: 'Reporting', href: '#reporting' },
    },
  ],
}

export const HIGHLIGHTS: SwissHighlightsProps = {
  eyebrow: 'CONSOLE PREVIEW',
  heading: 'What you ship from the DSP',
  body: 'A focused console for advertisers: campaign hierarchy, deterministic delivery, transparent spend, and one source of truth for every rupee.',
  badge: 'ALL SURFACES',
  items: [
    { title: 'Campaigns', caption: 'PLANNING', swatch: 'primary' },
    { title: 'Line items', caption: 'DELIVERY', swatch: 'muted' },
    { title: 'Audiences', caption: 'TARGETING', swatch: 'dark' },
    { title: 'Reports', caption: 'OUTCOMES', swatch: 'primary' },
  ],
}

export const MODULES: SwissModulesProps = {
  eyebrow: 'BUYER WORKFLOWS',
  heading: 'Surfaces in the DSP',
  body: 'From plan to proof, the DSP is built around the everyday moves a buyer makes — and the receipts they keep.',
  modules: [
    {
      eyebrow: 'Plan, structure, brief',
      title: 'CAMPAIGNS',
      body: 'Hierarchy from advertiser to creative, with line-item pacing, flighting, and budget guards.',
      location: 'PLANNING SURFACE',
      tags: ['Hierarchy', 'Pacing', 'Budgets'],
    },
    {
      eyebrow: 'Audience, geo, context',
      title: 'TARGETING',
      body: 'Combine location, device, and site-category signals into reusable targeting with deterministic match.',
      location: 'TARGETING SURFACE',
      tags: ['Audiences', 'Signals', 'Match'],
    },
    {
      eyebrow: 'Auctions in flight',
      title: 'BIDDER',
      body: 'Live latency, win rate, and bid landscape per line item. Tune the curves without leaving the page.',
      location: 'DELIVERY SURFACE',
      tags: ['Latency', 'Win rate', 'Curves'],
      variant: 'dark',
    },
    {
      eyebrow: 'Outcomes & receipts',
      title: 'REPORTING',
      body: 'Per-campaign attribution, conversions, and a ledger view of every rupee spent.',
      location: 'OUTCOMES SURFACE',
      tags: ['Attribution', 'Receipts', 'Exports'],
    },
  ],
}

export const PRICING: SwissPricingProps = {
  heading: 'DSP plans',
  body: 'Self-serve buying with finance-grade reporting. Pricing scales with monthly working media, not seat counts.',
  tiers: [
    {
      price: '₹0',
      unit: 'SANDBOX',
      name: 'STARTER',
      body: 'Spin up a sandbox tenant. Run synthetic auctions and inspect the receipts they emit.',
      features: ['Sandbox campaigns & creatives', 'Synthetic bid stream', 'Read-only ledger view'],
      cta: { label: 'Start sandbox', href: '/dsp/sign-up' },
    },
    {
      price: '2.5%',
      unit: 'OF WORKING MEDIA',
      name: 'STUDIO',
      body: 'For independent buyers and small studios moving real spend through the exchange.',
      features: [
        'Live bidder with caps',
        'Conversion tracking',
        'Prepaid ₹ wallet via UPI or card',
      ],
      cta: { label: 'Buy Studio', href: '/dsp/sign-up' },
    },
    {
      price: '1.5%',
      unit: 'OF WORKING MEDIA',
      name: 'AGENCY',
      body: 'For multi-advertiser desks. Tenant scoping, role separation, and audit exports.',
      features: ['Multi-advertiser tenants', 'Role-based access', 'Audit-ready exports'],
      cta: { label: 'Buy Agency', href: '/dsp/sign-up' },
      recommended: true,
      ctaVariant: 'dark',
    },
    {
      price: 'Custom',
      unit: 'ENTERPRISE',
      name: 'ENTERPRISE',
      body: 'For brands with finance-grade reporting needs. Monthly invoicing and reserved capacity.',
      features: ['Reserved bidder capacity', 'Monthly GST invoicing', 'Dedicated success engineer'],
      cta: { label: 'Talk to sales', href: 'mailto:dsp@vara.exchange' },
      note: 'Quotes shaped per program',
    },
  ],
  footnoteLeft: 'ALL PRICES IN ₹ · GST AS APPLICABLE',
  footnoteRight: 'EMAIL DSP@VARA.EXCHANGE FOR A WALKTHROUGH',
}

export const FOOTER: SwissFooterProps = {
  brand: 'Vara · DSP',
  brandLogo: { src: '/VaraAds.png', alt: 'Varaads', width: 1080, height: 1080 },
  blurb:
    'Demand-side console for the Vara exchange. Buy website ads with precision, pay in ₹, and keep a receipt for every rupee.',
  meta: 'DSP CONSOLE · LIVE 2026',
  columns: [
    {
      title: 'BUY',
      links: [
        { label: 'Campaigns', href: '#campaigns' },
        { label: 'Targeting', href: '#targeting' },
        { label: 'Bidder', href: '#bidding' },
        { label: 'Reporting', href: '#reporting' },
      ],
    },
    {
      title: 'ACCOUNT',
      links: [
        { label: 'Sign in', href: '/dsp/sign-in' },
        { label: 'Sign up', href: '/dsp/sign-up' },
        { label: 'Docs', href: '#docs' },
        { label: 'Contact', href: 'mailto:dsp@vara.exchange' },
      ],
    },
  ],
  legal: {
    copyright: '© 2026 VARA EXCHANGE · DSP@VARA.EXCHANGE',
    links: [
      { label: 'TERMS', href: '#terms' },
      { label: 'PRIVACY', href: '#privacy' },
      { label: 'BILLING', href: '#billing' },
    ],
  },
  newsletterHeading: 'Get the buyer brief',
  newsletterBody:
    'Monthly notes on the bidder, targeting, and reporting — written for advertisers.',
}
