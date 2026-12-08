import { PlacementStatus } from '@prisma/client'
import type { AdFormat, Placement } from '@prisma/client'
import { z } from 'zod'

import type { Numberified } from '@/components/ssp/payouts/types'

/** Ad unit types a publisher can create today. */
export const AD_UNIT_TYPES = ['BANNER', 'IN_ARTICLE'] as const
export type AdUnitType = (typeof AD_UNIT_TYPES)[number]

/** Custom display sizes (kept in step with the backend). */
export const DISPLAY_MIN = 50
export const DISPLAY_MAX = 1200

/** Fonts an in-article ad can use (kept in step with the backend's AD_FONTS). */
export const AD_FONTS = [
  { value: 'SITE', label: 'Same as my site' },
  { value: 'ARIAL', label: 'Arial' },
  { value: 'VERDANA', label: 'Verdana' },
  { value: 'TIMES', label: 'Times New Roman' },
  { value: 'GEORGIA', label: 'Georgia' },
  { value: 'TREBUCHET', label: 'Trebuchet MS' },
  { value: 'TAHOMA', label: 'Tahoma' },
  { value: 'LORA', label: 'Lora' },
  { value: 'OPEN_SANS', label: 'Open Sans' },
  { value: 'OPEN_SANS_LIGHT', label: 'Open Sans Light' },
  { value: 'UBUNTU', label: 'Ubuntu' },
  { value: 'ROBOTO', label: 'Roboto' },
  { value: 'ROBOTO_LIGHT', label: 'Roboto Light' },
  { value: 'MERRIWEATHER', label: 'Merriweather' },
  { value: 'POPPINS', label: 'Poppins' },
] as const
export type AdFont = (typeof AD_FONTS)[number]['value']
const FONT_KEYS = AD_FONTS.map(f => f.value) as [AdFont, ...AdFont[]]

const COLOR = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Colours must look like #1A2B3C')

export const InArticleStyleSchema = z.object({
  font: z.enum(FONT_KEYS),
  titleColor: COLOR,
  descriptionColor: COLOR,
  backgroundColor: COLOR,
})
export type InArticleStyle = z.infer<typeof InArticleStyleSchema>

/** Varaads-optimized look, also the starting point for custom styles. */
export const OPTIMIZED_STYLE: InArticleStyle = {
  font: 'SITE',
  titleColor: '#37322F',
  descriptionColor: '#5F5853',
  backgroundColor: '#FFFFFF',
}

const inRange = (v: number | undefined): boolean =>
  v !== undefined && v >= DISPLAY_MIN && v <= DISPLAY_MAX

export const CreatePlacementSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(80)
      .regex(/^[a-zA-Z0-9_-]+$/, 'Letters, numbers, _ or - only'),
    format: z.enum(AD_UNIT_TYPES),
    width: z.number({ invalid_type_error: 'Enter a width' }).int().positive().optional(),
    height: z.number({ invalid_type_error: 'Enter a height' }).int().positive().optional(),
    // Rupees per 1,000 impressions; the backend stores floorCpmMicros.
    floorCpmInr: z
      .number({ invalid_type_error: 'Enter a floor price in ₹' })
      .min(0, "Floor price can't be negative")
      .max(10_000, 'Floor price can be at most ₹10,000 CPM')
      .default(0),
  })
  .extend({ style: InArticleStyleSchema.optional() })
  .refine(
    v =>
      v.format !== 'BANNER' ||
      (v.width === undefined && v.height === undefined) ||
      (inRange(v.width) && inRange(v.height)),
    {
      message: `Custom size must be ${DISPLAY_MIN}–${DISPLAY_MAX} px wide and high`,
      path: ['width'],
    },
  )

export type CreatePlacementInput = z.infer<typeof CreatePlacementSchema>

// Placement with floorCpmMicros as a number, safe to pass to client components.
export type PlacementRow = Numberified<Placement>

export const UpdatePlacementStatusSchema = z.object({
  status: z.nativeEnum(PlacementStatus),
})

export const AD_FORMAT_LABELS: Record<AdFormat, string> = {
  BANNER: 'Display',
  IN_ARTICLE: 'In-article',
  NATIVE: 'Native',
  INTERSTITIAL: 'Interstitial',
  VIDEO: 'Video',
}

/** One existing ad unit, as shown on its read-only "View" page. */
export interface AdUnitView {
  id: string
  name: string
  format: AdFormat
  status: PlacementStatus
  width: number | null
  height: number | null
  style: InArticleStyle | null
}
