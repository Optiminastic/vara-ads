import { AdFormat, PlacementStatus } from '@prisma/client'
import type { Placement } from '@prisma/client'
import { z } from 'zod'

export const CreatePlacementSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(80)
      .regex(/^[a-zA-Z0-9_-]+$/, 'Letters, numbers, _ or - only'),
    format: z.nativeEnum(AdFormat),
    width: z.number().int().positive().max(4096).optional(),
    height: z.number().int().positive().max(4096).optional(),
    floorCpmInr: z
      .number({ invalid_type_error: 'Enter a floor price in ₹' })
      .nonnegative("Floor price can't be negative")
      .max(10_000, 'Floor price can be at most ₹10,000 CPM')
      .default(0),
  })
  .refine(v => v.format !== 'BANNER' || (v.width !== undefined && v.height !== undefined), {
    message: 'Banner requires width and height',
    path: ['width'],
  })

export type CreatePlacementInput = z.infer<typeof CreatePlacementSchema>

export const UpdatePlacementStatusSchema = z.object({
  status: z.nativeEnum(PlacementStatus),
})

// Client-safe placement: BigInt money columns are sent to the browser as plain numbers.
export type PlacementRow = Omit<Placement, 'floorCpmMicros'> & { floorCpmMicros: number }

export function toPlacementRow(p: Placement): PlacementRow {
  return { ...p, floorCpmMicros: Number(p.floorCpmMicros) }
}

export const AD_FORMAT_LABELS: Record<AdFormat, string> = {
  BANNER: 'Banner',
  NATIVE: 'Native',
  INTERSTITIAL: 'Interstitial',
  VIDEO: 'Video',
}

export const ALL_FORMATS: AdFormat[] = ['BANNER', 'NATIVE', 'INTERSTITIAL', 'VIDEO']
