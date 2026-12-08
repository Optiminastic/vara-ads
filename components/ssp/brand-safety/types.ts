import type { Vertical } from '@prisma/client'
import { z } from 'zod'

export const BrandSafetySchema = z.object({
  blockedVerticals: z.array(z.string()),
  blockedDomains: z.array(z.string()),
})

export interface BrandSafetySettings {
  blockedVerticals: Vertical[]
  blockedDomains: string[]
}

/** One domain per line or comma-separated -> trimmed, de-duplicated list. */
export function parseDomains(text: string): string[] {
  const items = text
    .split(/[\n,]/)
    .map(d => d.trim().toLowerCase())
    .filter(Boolean)
  return [...new Set(items)]
}
