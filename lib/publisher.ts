import { cache } from "react"
import { redirect } from "next/navigation"
import { addAccountUrl } from "@/lib/hosts"
import { prisma } from "@/lib/prisma"
import type { Publisher } from "@prisma/client"

/**
 * The signed-in user's SSP (publisher) account. Users without one are sent to
 * the "add account" page — it is never created implicitly.
 */
export const requirePublisher = cache(async (userId: string): Promise<Publisher> => {
  const publisher = await prisma.publisher.findUnique({ where: { userId } })
  if (!publisher) redirect(addAccountUrl("ssp"))
  return publisher
})
