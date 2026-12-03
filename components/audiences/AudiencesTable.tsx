"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { deleteAudience } from "@/services/audiences"
import { FilePenIcon, NavAudiencesItemIcon, TrashIcon } from "@/icons"
import { ruleSummary } from "./audienceSummary"
import type { AudienceRules } from "./types"

export interface AudienceRow {
  id: string
  name: string
  createdAt: string
  rules: AudienceRules
}

interface AudiencesTableProps {
  audiences: AudienceRow[]
}

function EmptyState(): React.JSX.Element {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-[rgba(55,50,47,0.2)] bg-white px-6 py-12 text-center">
      <NavAudiencesItemIcon className="size-6 text-muted-foreground" />
      <p className="text-sm font-medium text-[#37322F]">No audiences yet</p>
      <p className="max-w-sm text-[11px] text-muted-foreground">
        Save a reusable mix of locations, devices, operating systems, browsers, languages and hours.
      </p>
      <Link href="/dashboard/audiences/new" className="mt-2 h-8 rounded-md bg-[#37322F] px-4 text-xs font-medium leading-8 text-white">
        Create audience
      </Link>
    </div>
  )
}

export function AudiencesTable({ audiences }: AudiencesTableProps): React.JSX.Element {
  const router = useRouter()
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const remove = async (a: AudienceRow): Promise<void> => {
    setBusy(a.id)
    setError(null)
    try {
      await deleteAudience(a.id)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the audience")
    } finally {
      setBusy(null)
    }
  }

  if (audiences.length === 0) return <EmptyState />
  return (
    <div className="flex flex-col gap-2">
      {error && <p className="rounded-md bg-[#FDECEC] px-3 py-2 text-xs text-[#B91C1C]">{error}</p>}
      {audiences.map((a) => (
        <article key={a.id} className="rounded-xl border border-[rgba(55,50,47,0.12)] bg-white p-4">
          <header className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-[#37322F]">{a.name}</h2>
              <p className="text-[10px] text-muted-foreground">Created {new Date(a.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}</p>
            </div>
            <div className="flex gap-1.5">
              <Link
                href={`/dashboard/audiences/${a.id}/edit`}
                className="flex h-7 items-center gap-1 rounded-md border border-[rgba(55,50,47,0.15)] px-2.5 text-[11px] font-medium text-[#37322F] hover:bg-[#F7F4F1]"
              >
                <FilePenIcon className="size-3" />
                Edit
              </Link>
              <button
                type="button"
                disabled={busy === a.id}
                onClick={() => void remove(a)}
                className="flex h-7 items-center gap-1 rounded-md border border-[rgba(55,50,47,0.15)] px-2.5 text-[11px] font-medium text-[#B91C1C] hover:bg-[#FDECEC] disabled:opacity-50"
              >
                <TrashIcon className="size-3" />
                {busy === a.id ? "Deleting…" : "Delete"}
              </button>
            </div>
          </header>
          <dl className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
            {ruleSummary(a.rules).map((s) => (
              <div key={s.label} className="flex gap-2 text-[11px]">
                <dt className="w-16 shrink-0 text-muted-foreground">{s.label}</dt>
                <dd className="min-w-0 truncate text-[#37322F]" title={s.value}>{s.value}</dd>
              </div>
            ))}
          </dl>
        </article>
      ))}
    </div>
  )
}
