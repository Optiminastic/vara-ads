"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import type { DeviceType, Targeting } from "@prisma/client"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { saveTargeting } from "@/services/campaigns"
import { Loader2 } from "lucide-react"
import { HardDriveIcon, AudiencesIcon, MonitorIcon, PhoneIcon } from "@/icons"
import { Pill } from "./TargetingFormFields"
import { WizardSection } from "./WizardSection"
import { GeoTargetingDialog } from "@/components/campaigns/GeoTargetingDialog"
import { decodeGeos, encodeGeos, type GeoSelection } from "@/lib/geo/encoding"

interface Props {
  campaignId: string
  initial: Targeting | null
}

const DEVICES: DeviceType[] = ["DESKTOP", "MOBILE"]

export function TargetingForm({ campaignId, initial }: Props): React.JSX.Element {
  const router = useRouter()
  const [devices, setDevices] = useState<DeviceType[]>(initial?.deviceTypes ?? [])
  const [geos, setGeos] = useState<GeoSelection>(decodeGeos(initial?.geos ?? []))
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)

  const toggle = <T,>(arr: T[], v: T): T[] => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    setError("")
    setSaving(true)
    try {
      await saveTargeting(campaignId, { deviceTypes: devices, geos: encodeGeos(geos) })
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="border-[rgba(10,10,10,0.12)] shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(10,10,10,0.08)]">
      <CardContent className="p-5">
        <form onSubmit={handleSubmit} className="space-y-5">
          <WizardSection
            icon={HardDriveIcon}
            title="Devices"
            description="Desktop, mobile, or both."
          >
            <div className="flex gap-1.5">
              {DEVICES.map((d) => {
                const Icon = d === "DESKTOP" ? MonitorIcon : PhoneIcon
                return (
                  <Pill
                    key={d}
                    label={d.charAt(0) + d.slice(1).toLowerCase()}
                    active={devices.includes(d)}
                    onClick={() => setDevices((p) => toggle(p, d))}
                    icon={<Icon className="size-3.5" />}
                  />
                )
              })}
            </div>
          </WizardSection>

          <WizardSection
            icon={AudiencesIcon}
            title="Geos"
            description="Region, country, or state — drill in for fine-grained targeting."
          >
            <GeoTargetingDialog value={geos} onChange={setGeos} />
          </WizardSection>

          {error && (
            <div className="rounded-md border border-[rgba(10,10,10,0.12)] bg-[#ECEAE2] px-3 py-2 text-xs text-[#1F40CD]">{error}</div>
          )}

          <div className="flex justify-end pt-2 border-t border-[rgba(10,10,10,0.08)]">
            <Button
              type="submit"
              size="sm"
              disabled={saving}
              className="h-8 gap-1.5 text-xs rounded-full px-4 bg-[#1F40CD] text-white hover:bg-[#1A36B0] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(10,10,10,0.18)]"
            >
              {saving && <Loader2 className="size-3 animate-spin" />}
              Save targeting
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
