'use client'

import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'

import type { DeviceType, Targeting } from '@prisma/client'
import { Loader2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { CircleCheckIcon } from '@/icons'
import { parseGeos } from '@/lib/geo/geoList'
import { saveTargeting } from '@/services/campaigns'

import { CampaignTabHeader } from './CampaignTabHeader'
import { TargetingWhere } from './TargetingSections'
import { TargetingSummary } from './TargetingSummary'

interface Props {
  campaignId: string
  initial: Targeting | null
}

interface FormState {
  devices: DeviceType[]
  geos: string
}

function buildInitialState(initial: Targeting | null): FormState {
  return {
    devices: initial?.deviceTypes ?? [],
    geos: (initial?.geos ?? []).join(', '),
  }
}

function arraysEqual<T>(a: readonly T[], b: readonly T[]): boolean {
  if (a.length !== b.length) return false
  return a.every(v => b.includes(v))
}

function isDirty(state: FormState, initial: FormState): boolean {
  return !arraysEqual(state.devices, initial.devices) || state.geos !== initial.geos
}

interface TargetingFormHook {
  state: FormState
  initialState: FormState
  error: string
  saving: boolean
  patch: (p: Partial<FormState>) => void
  submit: (e: React.FormEvent) => void
}

function useTargetingForm({ campaignId, initial }: Props): TargetingFormHook {
  const router = useRouter()
  const initialState = useMemo(() => buildInitialState(initial), [initial])
  const [state, setState] = useState<FormState>(initialState)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const patch = (p: Partial<FormState>): void => setState(s => ({ ...s, ...p }))

  const save = async (): Promise<void> => {
    setError('')
    setSaving(true)
    try {
      await saveTargeting(campaignId, { deviceTypes: state.devices, geos: parseGeos(state.geos) })
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save')
    } finally {
      setSaving(false)
    }
  }
  const submit = (e: React.FormEvent): void => {
    e.preventDefault()
    void save()
  }
  return { state, initialState, error, saving, patch, submit }
}

interface SaveBarProps {
  dirty: boolean
  saving: boolean
  saved: boolean
}

function TargetingSaveBar({ dirty, saving, saved }: SaveBarProps): React.JSX.Element {
  return (
    <>
      {dirty && !saving && (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF7E0] px-2 py-0.5 text-[10px] font-medium text-[#A16207]">
          Unsaved changes
        </span>
      )}
      {!dirty && !saving && saved && (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#F0F7EE] px-2 py-0.5 text-[10px] font-medium text-[#15803D]">
          <CircleCheckIcon className="size-2.5" />
          Saved
        </span>
      )}
      <Button
        type="submit"
        size="sm"
        disabled={saving || !dirty}
        className="h-8 gap-1.5 rounded-full bg-[#37322F] px-4 text-xs text-[#FAFAF8] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(55,50,47,0.18)] hover:bg-[#2A2520] disabled:opacity-40"
      >
        {saving && <Loader2 className="size-3 animate-spin" />}
        Save targeting
      </Button>
    </>
  )
}

const toggle = <T,>(arr: T[], v: T): T[] =>
  arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v]

export function TargetingForm(props: Props): React.JSX.Element {
  const { state, initialState, error, saving, patch, submit } = useTargetingForm(props)
  const dirty = isDirty(state, initialState)

  return (
    <form onSubmit={submit} className="space-y-3">
      <CampaignTabHeader
        title="Targeting"
        description="Define who sees this campaign by country and device. Leave a section empty to leave it open."
        right={<TargetingSaveBar dirty={dirty} saving={saving} saved={props.initial !== null} />}
      />
      <TargetingSummary devices={state.devices.length} geos={parseGeos(state.geos).length} />
      <Card className="border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
        <CardContent className="space-y-5 p-4">
          <TargetingWhere
            devices={state.devices}
            geos={state.geos}
            onToggleDevice={d => patch({ devices: toggle(state.devices, d) })}
            onChangeGeos={v => patch({ geos: v })}
          />
          {error && (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}
        </CardContent>
      </Card>
    </form>
  )
}
