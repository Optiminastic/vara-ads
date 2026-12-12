import type { Campaign, Creative, CreativeFormat, Prisma } from '@prisma/client'

import type { CsvTable } from '@/lib/csv'
import { type ListFilter, type ListOption, hasFilters, pickParam } from '@/lib/listFilters'
import { prisma } from '@/lib/prisma'

const FORMATS = ['BANNER', 'HTML5', 'VIDEO', 'NATIVE'] as const
const SORTS = ['newest', 'oldest', 'name_asc'] as const

export const ADS_SORT: ListOption[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'name_asc', label: 'Name A–Z' },
]

export const FORMAT_FILTER: ListFilter = {
  param: 'format',
  label: 'Format',
  options: [
    { value: 'all', label: 'All formats' },
    { value: 'BANNER', label: 'Banner' },
    { value: 'HTML5', label: 'HTML5' },
    { value: 'VIDEO', label: 'Video' },
    { value: 'NATIVE', label: 'Native' },
  ],
}

export interface AdsFilters {
  q: string
  format: CreativeFormat | undefined
  campaign: string | undefined
  sort: (typeof SORTS)[number]
  filtered: boolean
}

export function parseAdsFilters(p: Record<string, string | undefined>): AdsFilters {
  return {
    q: (p['q'] ?? '').trim().slice(0, 100),
    format: pickParam(p['format'], FORMATS),
    campaign: p['campaign'] && p['campaign'] !== 'all' ? p['campaign'] : undefined,
    sort: pickParam(p['sort'], SORTS) ?? 'newest',
    filtered: hasFilters(p, ['q', 'format', 'campaign']),
  }
}

type CampaignSummary = Pick<Campaign, 'id' | 'name' | 'status'>
export type ListedCreative = Creative & { campaign: CampaignSummary }

const ORDER: Record<AdsFilters['sort'], Prisma.CreativeOrderByWithRelationInput> = {
  newest: { createdAt: 'desc' },
  oldest: { createdAt: 'asc' },
  name_asc: { name: 'asc' },
}
const SUMMARY = { select: { id: true, name: true, status: true } } as const

/**
 * Creatives that can serve: they belong to, or are reused by, a live campaign.
 * Uploaded media lives in the asset library (/dashboard/assets).
 */
export async function loadActiveCreatives(
  advertiserId: string,
  f: AdsFilters,
): Promise<ListedCreative[]> {
  const live = {
    advertiserId,
    status: 'ACTIVE' as const,
    ...(f.campaign ? { id: f.campaign } : {}),
  }
  const found = await prisma.creative.findMany({
    where: {
      OR: [{ campaign: live }, { campaignLinks: { some: { campaign: live } } }],
      ...(f.format ? { format: f.format } : {}),
      ...(f.q ? { name: { contains: f.q, mode: 'insensitive' as const } } : {}),
    },
    include: {
      campaign: SUMMARY,
      campaignLinks: { where: { campaign: live }, select: { campaign: SUMMARY } },
    },
    orderBy: ORDER[f.sort],
  })
  // Show the live campaign the creative runs in (its own, or one reusing it).
  return found.map(({ campaignLinks, ...cr }) => {
    const ownLive =
      cr.campaign.status === 'ACTIVE' && (!f.campaign || cr.campaign.id === f.campaign)
    return { ...cr, campaign: ownLive ? cr.campaign : (campaignLinks[0]?.campaign ?? cr.campaign) }
  })
}

/** How many ads are live in total, for "3 of 12". */
export function countActiveCreatives(advertiserId: string): Promise<number> {
  const live = { advertiserId, status: 'ACTIVE' as const }
  return prisma.creative.count({
    where: { OR: [{ campaign: live }, { campaignLinks: { some: { campaign: live } } }] },
  })
}

/** Active campaigns, for the toolbar's campaign filter. */
export async function adsCampaignFilter(advertiserId: string): Promise<ListFilter> {
  const campaigns = await prisma.campaign.findMany({
    where: { advertiserId, status: 'ACTIVE' },
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  })
  const options = [
    { value: 'all', label: 'All live campaigns' },
    ...campaigns.map(c => ({ value: c.id, label: c.name })),
  ]
  return { param: 'campaign', label: 'Campaign', options }
}

export function adsCsv(rows: ListedCreative[]): CsvTable {
  return {
    filename: 'ads',
    headers: ['Name', 'Format', 'Size', 'Campaign', 'Campaign status', 'Click URL', 'Created'],
    rows: rows.map(c => [
      c.name,
      c.format,
      `${c.width}x${c.height}`,
      c.campaign.name,
      c.campaign.status,
      c.clickUrl,
      c.createdAt.toISOString().split('T')[0] ?? '',
    ]),
  }
}
