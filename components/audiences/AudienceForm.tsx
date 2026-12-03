"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { createAudience, updateAudience } from "@/services/audiences"
import { withAudience } from "@/lib/adGroupDraft"
import { AudienceTargeting } from "./AudienceTargeting"
import { CreateAudienceSchema, emptyRules, type AudienceRules } from "./types"

interface AudienceFormProps {
  /** Set when editing an existing audience. */
  audience?: { id: string; name: string; rules: AudienceRules }
  /** Validated in-app path to go back to after creating (e.g. the new ad group form). */
  returnTo?: string
}

/** Create / edit audience form: name + targeting rules. */
export function AudienceForm({ audience, returnTo }: AudienceFormProps): React.JSX.Element {
  const router = useRouter()
  const [name, setName] = useState(audience?.name ?? "")
  const [rules, setRules] = useState<AudienceRules>(() => audience?.rules ?? emptyRules())
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const submit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    const parsed = CreateAudienceSchema.safeParse({ name, rules })
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check the form")
      return
    }
    setSaving(true)
    setError(null)
    try {
      if (audience) {
        await updateAudience(audience.id, parsed.data)
        router.push("/dashboard/audiences")
      } else {
        const created = await createAudience(parsed.data)
        router.push(returnTo ? withAudience(returnTo, created.id) : "/dashboard/audiences")
      }
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the audience")
      setSaving(false)
    }
  }

  return (
    <form
      onSubmit={submit}
      className="mx-auto flex w-full max-w-3xl flex-col gap-4 rounded-xl border border-[rgba(55,50,47,0.12)] bg-white p-5 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]"
    >
      <label className="space-y-1.5">
        <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">Name *</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Mumbai mobile shoppers"
          maxLength={80}
          className="h-9 w-full rounded-md border border-[rgba(55,50,47,0.15)] bg-white px-3 text-sm text-[#37322F] outline-none focus:border-[#37322F]"
        />
      </label>

      <AudienceTargeting rules={rules} onChange={(patch) => setRules((r) => ({ ...r, ...patch }))} />

      {error && <p className="rounded-md bg-[#FDECEC] px-3 py-2 text-xs text-[#B91C1C]">{error}</p>}

      <div className="flex justify-end gap-2 border-t border-[rgba(55,50,47,0.08)] pt-4">
        <Link
          href={returnTo ?? "/dashboard/audiences"}
          className="flex h-9 items-center rounded-md border border-[rgba(55,50,47,0.2)] bg-white px-4 text-xs font-medium text-[#37322F] hover:bg-[#F7F4F1]"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={saving}
          className="h-9 rounded-md bg-[#37322F] px-5 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] hover:bg-[#2A2622] disabled:opacity-60"
        >
          {saving ? "Saving…" : audience ? "Save changes" : returnTo ? "Create and use in ad group" : "Create audience"}
        </button>
      </div>
    </form>
  )
}
