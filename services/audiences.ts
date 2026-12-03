import { z } from "zod"
import type { CreateAudienceInput } from "@/components/audiences/types"

const CreatedSchema = z.object({ audience: z.object({ id: z.string(), name: z.string() }) })
export type CreatedAudience = z.infer<typeof CreatedSchema>["audience"]

async function errorFrom(res: Response): Promise<Error> {
  const body = (await res.json().catch(() => ({}))) as { error?: unknown }
  return new Error(typeof body.error === "string" ? body.error : `Request failed: ${res.status}`)
}

export async function createAudience(input: CreateAudienceInput): Promise<CreatedAudience> {
  const res = await fetch("/api/audiences", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw await errorFrom(res)
  return CreatedSchema.parse(await res.json()).audience
}

export async function updateAudience(id: string, input: CreateAudienceInput): Promise<CreatedAudience> {
  const res = await fetch(`/api/audiences/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw await errorFrom(res)
  return CreatedSchema.parse(await res.json()).audience
}

export async function deleteAudience(id: string): Promise<void> {
  const res = await fetch(`/api/audiences/${encodeURIComponent(id)}`, { method: "DELETE" })
  if (!res.ok) throw await errorFrom(res)
}
