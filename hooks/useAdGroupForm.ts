"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { z } from "zod"
import type { CampaignStatus, DeviceType, PricingModel, BidStrategy } from "@prisma/client"
import { createAdGroup } from "@/services/ad-groups"
import { clearAdGroupDraft, loadAdGroupDraft, saveAdGroupDraft } from "@/lib/adGroupDraft"

export interface AdGroupFormState {
  campaignId: string
  name: string
  status: CampaignStatus
  bidInr: string
  pricingModel: PricingModel
  bidStrategy: BidStrategy
  dailyCapInr: string
  startDate: string
  endDate: string
  geos: string
  deviceTypes: DeviceType[]
  audienceId: string
}

export interface AdGroupFormHook {
  step: number
  furthestStep: number
  state: AdGroupFormState
  error: string
  loading: boolean
  update: (patch: Partial<AdGroupFormState>) => void
  next: () => void
  back: () => void
  goTo: (n: number) => void
  submit: () => Promise<void>
  createAudience: () => void
}

interface AdGroupFormOptions {
  defaultCampaignId?: string
  /** Just-created audience to preselect (from ?audience=). */
  audienceId?: string
  /** Coming back from the create-audience page: restore the saved form. */
  resume?: boolean
}

const RETURN_TO = "/dashboard/ad-groups/new?resume=1"

// Shape check for a restored draft (always saved whole); anything else is ignored.
const DraftSchema = z.object({
  campaignId: z.string(), name: z.string(), status: z.enum(["DRAFT", "ACTIVE", "PAUSED", "ENDED"]),
  bidInr: z.string(), pricingModel: z.enum(["CPM", "CPC", "CPA"]),
  bidStrategy: z.enum(["MANUAL", "AUTO", "MAX_CONVERSIONS", "TARGET_CPA"]),
  dailyCapInr: z.string(), startDate: z.string(), endDate: z.string(), geos: z.string(),
  deviceTypes: z.array(z.enum(["DESKTOP", "MOBILE"])), audienceId: z.string(),
})

const INITIAL: AdGroupFormState = {
  campaignId: "",
  name: "",
  status: "DRAFT",
  bidInr: "150",
  pricingModel: "CPM",
  bidStrategy: "MANUAL",
  dailyCapInr: "",
  startDate: "",
  endDate: "",
  geos: "",
  deviceTypes: [],
  audienceId: "",
}

function validate(step: number, s: AdGroupFormState): string {
  if (step === 1) {
    if (!s.campaignId) return "Please select a campaign"
    if (s.name.trim().length < 2) return "Name must be at least 2 characters"
  }
  if (step === 2) {
    if (Number(s.bidInr) < 1) return "Bid must be at least ₹1"
    if (s.endDate && s.startDate && s.endDate <= s.startDate) return "End date must be after start date"
  }
  return ""
}

function parseGeos(raw: string): string[] {
  return raw.split(/[\s,]+/).map((g) => g.trim().toUpperCase()).filter((g) => g.length === 2)
}

export function useAdGroupForm({ defaultCampaignId = "", audienceId, resume }: AdGroupFormOptions = {}): AdGroupFormHook {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [furthestStep, setFurthestStep] = useState(1)
  const [state, setState] = useState<AdGroupFormState>({ ...INITIAL, campaignId: defaultCampaignId })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!resume && !audienceId) return
    const draft = DraftSchema.safeParse(loadAdGroupDraft())
    setState((s) => ({ ...s, ...(draft.success ? draft.data : {}), ...(audienceId ? { audienceId } : {}) }))
    clearAdGroupDraft()
    router.replace("/dashboard/ad-groups/new", { scroll: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on arrival
  }, [])

  const createAudience = (): void => {
    saveAdGroupDraft(state)
    router.push(`/dashboard/audiences/new?returnTo=${encodeURIComponent(RETURN_TO)}`)
  }

  const update = (patch: Partial<AdGroupFormState>): void =>
    setState((s) => ({ ...s, ...patch }))

  const next = (): void => {
    const err = validate(step, state)
    if (err) { setError(err); return }
    setError("")
    setStep((s) => { const ns = Math.min(s + 1, 2); setFurthestStep((f) => Math.max(f, ns)); return ns })
  }

  const back = (): void => { setError(""); setStep((s) => Math.max(s - 1, 1)) }

  const goTo = (target: number): void => {
    if (target < 1 || target > 2 || target > furthestStep) return
    setError("")
    setStep(target)
  }

  const submit = async (): Promise<void> => {
    const err = validate(step, state)
    if (err) { setError(err); return }
    setError("")
    setLoading(true)
    try {
      const { adGroup } = await createAdGroup({
        campaignId: state.campaignId,
        name: state.name,
        status: state.status,
        bidInr: Number(state.bidInr),
        pricingModel: state.pricingModel,
        bidStrategy: state.bidStrategy,
        dailyCapInr: state.dailyCapInr ? Number(state.dailyCapInr) : undefined,
        startDate: state.startDate ? new Date(state.startDate) : undefined,
        endDate: state.endDate ? new Date(state.endDate) : undefined,
        geos: parseGeos(state.geos),
        deviceTypes: state.deviceTypes,
        ...(state.audienceId ? { audienceId: state.audienceId } : {}),
      })
      clearAdGroupDraft()
      router.push(`/dashboard/ad-groups/${adGroup.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create ad group")
      setLoading(false)
    }
  }

  return { step, furthestStep, state, error, loading, update, next, back, goTo, submit, createAudience }
}
