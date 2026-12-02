import { z } from "zod"
import { AdFormat, PlacementStatus } from "@prisma/client"
import type { Placement } from "@prisma/client"
import type { Numberified } from "@/components/ssp/payouts/types"

export const CreatePlacementSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(80)
      .regex(/^[a-zA-Z0-9_-]+$/, "Letters, numbers, _ or - only"),
    format: z.nativeEnum(AdFormat),
    width: z.number().int().positive().max(4096).optional(),
    height: z.number().int().positive().max(4096).optional(),
    // Rupees per 1,000 impressions; the backend stores floorCpmMicros.
    floorCpmInr: z
      .number({ invalid_type_error: "Enter a floor price in ₹" })
      .min(0, "Floor price can't be negative")
      .max(10_000, "Floor price can be at most ₹10,000 CPM")
      .default(0),
  })
  .refine(
    (v) =>
      v.format !== "BANNER" || (v.width !== undefined && v.height !== undefined),
    { message: "Banner requires width and height", path: ["width"] },
  )

export type CreatePlacementInput = z.infer<typeof CreatePlacementSchema>

// Placement with floorCpmMicros as a number, safe to pass to client components.
export type PlacementRow = Numberified<Placement>

export const UpdatePlacementStatusSchema = z.object({
  status: z.nativeEnum(PlacementStatus),
})

export const AD_FORMAT_LABELS: Record<AdFormat, string> = {
  BANNER: "Banner",
  NATIVE: "Native",
  INTERSTITIAL: "Interstitial",
  VIDEO: "Video",
}

export const ALL_FORMATS: AdFormat[] = [
  "BANNER",
  "NATIVE",
  "INTERSTITIAL",
  "VIDEO",
]
