import { cache } from "react"
import { redirect } from "next/navigation"
import { addAccountUrl } from "@/lib/hosts"
import { prisma } from "@/lib/prisma"
import type { Advertiser } from "@prisma/client"

/**
 * The signed-in user's DSP (advertiser) account. Users without one are sent to
 * the "add account" page — it is never created implicitly.
 */
export const requireAdvertiser = cache(async (userId: string): Promise<Advertiser> => {
  const advertiser = await prisma.advertiser.findUnique({ where: { userId } })
  if (!advertiser) redirect(addAccountUrl("dsp"))
  return advertiser
})
