import type { PricingModel, Vertical } from '@prisma/client'

// The campaign wizard's weekly forecast.
//
// No campaign has delivered yet, so every number here is an ASSUMPTION
// (typical display-ad benchmarks), not measured data. That's why results
// are ranges and the card says "Rough estimate". Once the ad server records
// real delivery, these constants should be replaced with real averages.
//
// The model, in order:
// 1. Weekly spend: the most this campaign can spend in 7 days
//    (total budget, daily cap x 7, or budget spread over its dates).
// 2. Auction: you pay the market price or your bid, whichever is lower
//    (second-price). A bid below the market price wins fewer auctions.
// 3. Volume: the smaller of what the weekly spend can buy and what the
//    targeting and win rate can supply.

/** Typical prices to win an auction on the network, in rupees. */
export const MARKET_PRICE_INR: Record<PricingModel, number> = { CPM: 80, CPC: 8, CPA: 500 }
/** Share of matching ad requests won when bidding at or above the market price. */
export const MAX_WIN_RATE = 0.8
/** Ad requests a week across the whole network, all countries and devices. */
export const WEEKLY_INVENTORY = 1_500_000
const DEFAULT_FREQUENCY = 5
const DAY_MS = 24 * 60 * 60 * 1000

interface Rates {
  ctr: [number, number]
  cvr: [number, number]
}

// Click rate (of impressions) and conversion rate (of clicks), low-high,
// from typical display benchmarks. Cold display traffic converts at ~1-3%.
const RATES: Record<Vertical, Rates> = {
  ECOMMERCE: { ctr: [0.003, 0.008], cvr: [0.015, 0.03] },
  FINANCE: { ctr: [0.002, 0.006], cvr: [0.02, 0.04] },
  EDUCATION: { ctr: [0.003, 0.007], cvr: [0.02, 0.04] },
  TECHNOLOGY: { ctr: [0.002, 0.005], cvr: [0.015, 0.03] },
  GAMING: { ctr: [0.004, 0.01], cvr: [0.01, 0.03] },
  ENTERTAINMENT: { ctr: [0.004, 0.01], cvr: [0.01, 0.025] },
  TRAVEL: { ctr: [0.003, 0.008], cvr: [0.01, 0.025] },
  HEALTH: { ctr: [0.002, 0.006], cvr: [0.015, 0.03] },
  REAL_ESTATE: { ctr: [0.002, 0.005], cvr: [0.01, 0.025] },
  AUTOMOTIVE: { ctr: [0.002, 0.006], cvr: [0.01, 0.02] },
  FOOD: { ctr: [0.004, 0.009], cvr: [0.02, 0.04] },
  OTHER: { ctr: [0.002, 0.007], cvr: [0.01, 0.03] },
}

export interface ForecastInput {
  budgetInr: number
  /** 0 when there is no daily cap. */
  dailyCapInr: number
  bidInr: number
  pricingModel: PricingModel
  vertical: Vertical
  /** yyyy-mm-dd, or '' when not set. */
  startDate: string
  endDate: string
  geosCount: number
  deviceCount: number
  freqCap: number
}

export interface Range {
  low: number
  high: number
}

/** What stops the campaign getting more results this week. */
export type ForecastLimit = 'budget' | 'bid' | 'targeting'

export interface Forecast {
  weeklySpendInr: number
  spendInr: Range
  impressions: Range
  clicks: Range
  reach: Range
  costPerClickInr: Range
  limitedBy: ForecastLimit
}

function campaignDays(start: string, end: string): number | null {
  if (!start || !end) return null
  const ms = new Date(end).getTime() - new Date(start).getTime()
  return Number.isFinite(ms) && ms > 0 ? Math.max(1, Math.ceil(ms / DAY_MS)) : null
}

/** The most this campaign can spend in one week. */
export function weeklySpendInr(i: ForecastInput): number {
  const limits = [i.budgetInr]
  if (i.dailyCapInr > 0) limits.push(i.dailyCapInr * 7)
  const days = campaignDays(i.startDate, i.endDate)
  if (days !== null) limits.push((i.budgetInr / days) * 7)
  return Math.max(0, Math.min(...limits))
}

function targetingShare(geos: number, devices: number): number {
  const g = geos === 0 ? 1 : Math.min(1, 0.5 + geos * 0.05)
  // Only one device type reaches about 70% of the inventory.
  return devices === 1 ? g * 0.7 : g
}

interface Scenario {
  impressions: number
  clicks: number
  spend: number
  limitedBy: ForecastLimit
}

interface Rate {
  ctr: number
  cvr: number
}

function costPerImpression(model: PricingModel, price: number, rate: Rate): number {
  if (model === 'CPM') return price / 1000
  if (model === 'CPC') return price * rate.ctr
  return price * rate.ctr * rate.cvr
}

function scenario(i: ForecastInput, weekly: number, rate: Rate): Scenario {
  const market = MARKET_PRICE_INR[i.pricingModel]
  const price = Math.min(i.bidInr, market)
  const winRate = MAX_WIN_RATE * Math.min(1, i.bidInr / market)
  const supply = WEEKLY_INVENTORY * targetingShare(i.geosCount, i.deviceCount) * winRate
  const perImpression = costPerImpression(i.pricingModel, price, rate)
  const affordable = weekly / perImpression
  const impressions = Math.min(supply, affordable)
  let limitedBy: ForecastLimit = 'budget'
  if (supply < affordable) limitedBy = i.bidInr < market ? 'bid' : 'targeting'
  return {
    impressions,
    clicks: impressions * rate.ctr,
    spend: impressions * perImpression,
    limitedBy,
  }
}

function range(a: number, b: number): Range {
  return { low: Math.round(Math.min(a, b)), high: Math.round(Math.max(a, b)) }
}

const EMPTY: Range = { low: 0, high: 0 }

/** Weekly forecast as low-high ranges. All zero until a budget and bid are set. */
export function forecast(i: ForecastInput): Forecast {
  const weekly = weeklySpendInr(i)
  if (weekly <= 0 || i.bidInr <= 0) {
    const none = { impressions: EMPTY, clicks: EMPTY, reach: EMPTY, spendInr: EMPTY }
    return { ...none, weeklySpendInr: 0, costPerClickInr: EMPTY, limitedBy: 'budget' }
  }
  const r = RATES[i.vertical]
  const lo = scenario(i, weekly, { ctr: r.ctr[0], cvr: r.cvr[0] })
  const hi = scenario(i, weekly, { ctr: r.ctr[1], cvr: r.cvr[1] })
  const mid = scenario(i, weekly, {
    ctr: (r.ctr[0] + r.ctr[1]) / 2,
    cvr: (r.cvr[0] + r.cvr[1]) / 2,
  })
  const freq = i.freqCap > 0 ? i.freqCap : DEFAULT_FREQUENCY
  return {
    weeklySpendInr: Math.round(weekly),
    spendInr: range(lo.spend, hi.spend),
    impressions: range(lo.impressions, hi.impressions),
    clicks: range(lo.clicks, hi.clicks),
    reach: range(lo.impressions / freq, hi.impressions / freq),
    costPerClickInr: range(lo.spend / lo.clicks, hi.spend / hi.clicks),
    limitedBy: mid.limitedBy,
  }
}
