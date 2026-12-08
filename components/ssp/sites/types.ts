import { z } from 'zod'

export const SITE_STATUSES = ['GETTING_READY', 'READY', 'NEEDS_ATTENTION'] as const
export type SiteStatus = (typeof SITE_STATUSES)[number]

export const SiteSchema = z.object({
  id: z.string(),
  domain: z.string(),
  url: z.string(),
  status: z.enum(SITE_STATUSES),
  createdAt: z.string(),
})
export type SiteRow = z.infer<typeof SiteSchema>

/** A row on the Sites page: the site plus whether its Varaads code was found. */
export type SiteListRow = SiteRow & { codeVerified: boolean }

export const SITE_STATUS: Record<SiteStatus, { label: string; hint: string; tint: string }> = {
  GETTING_READY: {
    label: 'Getting ready',
    hint: "We're reviewing this site. Ads start once it's ready.",
    tint: 'bg-[#FFF3E8] text-[#C2410C] border-[#C2410C]/20',
  },
  READY: {
    label: 'Ready',
    hint: 'Ads can show on this site.',
    tint: 'bg-[#E8F5E9] text-[#15803D] border-[#15803D]/20',
  },
  NEEDS_ATTENTION: {
    label: 'Needs attention',
    hint: 'Something is stopping ads on this site.',
    tint: 'bg-[#FEE2E2] text-[#B91C1C] border-[#B91C1C]/20',
  },
}

export function toSiteStatus(value: string): SiteStatus {
  return (SITE_STATUSES as readonly string[]).includes(value)
    ? (value as SiteStatus)
    : 'GETTING_READY'
}
