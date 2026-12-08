'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { sameSelection } from '@/lib/assetSelection'
import { type AssetTarget, saveAssetSelection } from '@/services/assets'

import { SelectedAssets } from './SelectedAssets'
import type { AssetSelection } from './types'

interface AssetAssignmentCardProps {
  target: AssetTarget
  initial: AssetSelection
  description: string
}

interface AssignmentState {
  value: AssetSelection
  setValue: (value: AssetSelection) => void
  dirty: boolean
  saving: boolean
  save: () => Promise<void>
  discard: () => void
}

function useAssignment(target: AssetTarget, initial: AssetSelection): AssignmentState {
  const router = useRouter()
  const [saved, setSaved] = useState(initial)
  const [value, setValue] = useState(initial)
  const [saving, setSaving] = useState(false)
  const save = async (): Promise<void> => {
    setSaving(true)
    try {
      const next = await saveAssetSelection(target, value)
      setSaved(next)
      setValue(next)
      toast.success('Assets saved')
      router.refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save assets')
    }
    setSaving(false)
  }
  return {
    value,
    setValue,
    dirty: !sameSelection(saved, value),
    saving,
    save,
    discard: () => setValue(saved),
  }
}

interface AssignmentActionsProps {
  saving: boolean
  onDiscard: () => void
  onSave: () => Promise<void>
}

function AssignmentActions({
  saving,
  onDiscard,
  onSave,
}: AssignmentActionsProps): React.JSX.Element {
  return (
    <div className="flex gap-2">
      <Button
        size="sm"
        variant="outline"
        className="h-7 text-[11px]"
        disabled={saving}
        onClick={onDiscard}
      >
        Discard
      </Button>
      <Button size="sm" className="h-7 text-[11px]" disabled={saving} onClick={() => void onSave()}>
        {saving ? 'Saving…' : 'Save assets'}
      </Button>
    </div>
  )
}

/** Edit-page card: change the assigned folders/files and save them. */
export function AssetAssignmentCard({
  target,
  initial,
  description,
}: AssetAssignmentCardProps): React.JSX.Element {
  const { value, setValue, dirty, saving, save, discard } = useAssignment(target, initial)
  return (
    <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <CardHeader className="flex flex-row items-center justify-between border-b border-[rgba(55,50,47,0.12)] px-3.5 py-2.5">
        <div>
          <CardTitle className="text-muted-foreground text-[11px] font-medium tracking-widest uppercase">
            Creative assets
          </CardTitle>
          <p className="text-muted-foreground mt-0.5 text-[11px]">{description}</p>
        </div>
        {dirty && <AssignmentActions saving={saving} onDiscard={discard} onSave={save} />}
      </CardHeader>
      <CardContent className="p-3.5">
        <SelectedAssets value={value} onChange={setValue} disabled={saving} />
      </CardContent>
    </Card>
  )
}
