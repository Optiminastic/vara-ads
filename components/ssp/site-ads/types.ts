import { z } from 'zod'

/** Site-wide ad formats (kept in step with the backend's AD_FORMATS). */
export const AD_FORMAT_KEYS = ['SIDE_RAILS', 'ANCHOR', 'TOP_ANCHOR', 'VIGNETTE', 'IN_PAGE'] as const
export type SiteAdFormat = (typeof AD_FORMAT_KEYS)[number]

export const SITE_AD_FORMATS: Record<SiteAdFormat, { label: string; description: string }> = {
  SIDE_RAILS: {
    label: 'Side rails',
    description:
      'Tall ads in the empty space on the left and right of your page. Wide screens only.',
  },
  ANCHOR: {
    label: 'Bottom anchor',
    description: 'A slim ad stuck to the bottom of the screen. Visitors can collapse it.',
  },
  TOP_ANCHOR: {
    label: 'Top anchor',
    description: 'A slim ad across the top of the screen as visitors scroll.',
  },
  IN_PAGE: {
    label: 'In-page',
    description: 'Ads placed inside your content, between sections and paragraphs.',
  },
  VIGNETTE: {
    label: 'Vignette',
    description: 'A full-screen ad between page views. Visitors can close it any time.',
  },
}

export function toSiteAdFormats(values: string[]): SiteAdFormat[] {
  return AD_FORMAT_KEYS.filter(k => values.includes(k))
}

export interface SiteAdSettings {
  autoAds: boolean
  formats: SiteAdFormat[]
}

export type PreviewDevice = 'mobile' | 'desktop'

/** A site row on the "By site" tab and in the preview. */
export interface SiteAdsRow {
  id: string
  domain: string
  url: string
  codeVerified: boolean
  autoAds: boolean
  formats: SiteAdFormat[]
}

export const AdCodeSchema = z.object({ snippet: z.string(), publisherCode: z.string() })
export type AdCode = z.infer<typeof AdCodeSchema>

export const VerifyResultSchema = z.object({
  verified: z.boolean(),
  message: z.string(),
  status: z.string().optional(),
})
export type VerifyResult = z.infer<typeof VerifyResultSchema>

export const SitePreviewSchema = z.discriminatedUnion('mode', [
  z.object({ mode: z.literal('frame'), url: z.string() }),
  z.object({ mode: z.literal('snapshot'), url: z.string(), html: z.string() }),
  z.object({ mode: z.literal('unavailable'), url: z.string(), message: z.string() }),
])
export type SitePreview = z.infer<typeof SitePreviewSchema>

export const SavedAdSettingsSchema = z.object({
  autoAds: z.boolean(),
  adFormats: z.array(z.string()),
})
