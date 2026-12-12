import { z } from 'zod'

const ProfileSchema = z.object({
  legalName: z.string(),
  gstin: z.string().nullable(),
  addressLine1: z.string(),
  addressLine2: z.string().nullable(),
  city: z.string(),
  state: z.string(),
  postalCode: z.string(),
  country: z.string(),
})

/** The copy of "billed to" stored on each receipt when it was issued (audit #40). */
export const BilledToSchema = z.object({
  projectName: z.string(),
  email: z.string().nullable(),
  profile: ProfileSchema.nullable(),
})
export type BilledTo = z.infer<typeof BilledToSchema>

/** The lines printed under "Billed to". */
export function billedToLines(b: BilledTo): string[] {
  const p = b.profile
  if (!p) return [b.projectName, b.email ?? ''].filter(Boolean)
  return [
    p.legalName,
    p.addressLine1,
    p.addressLine2 ?? '',
    `${p.city}, ${p.state} ${p.postalCode}`,
    p.country === 'IN' ? 'India' : p.country,
    p.gstin ? `GSTIN: ${p.gstin}` : '',
    b.email ?? '',
  ].filter(Boolean)
}
