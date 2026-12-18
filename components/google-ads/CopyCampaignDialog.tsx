'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'

import { zodResolver } from '@hookform/resolvers/zod'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { CopyRun } from '@/hooks/useCopyImportedCampaign'

import { CopyCampaignForm } from './CopyCampaignForm'
import { CopyResultView } from './CopyResultView'
import { type CopyFormInput, CopyFormSchema, type CopyFormValues } from './importedTypes'

interface Props {
  name: string
  /** "Google Ads" or "Meta". */
  platform: string
  /** "ad groups" or "ad sets as ad groups". */
  groups: string
  copied: boolean
  suggestedBudgetInr: number
  run: CopyRun
}

function DialogIntro({
  name,
  platform,
  groups,
}: Omit<Props, 'copied' | 'suggestedBudgetInr' | 'run'>): React.JSX.Element {
  return (
    <DialogHeader>
      <DialogTitle className="text-[15px] font-medium text-[#37322F]">
        Copy “{name}” to Varaads
      </DialogTitle>
      <DialogDescription className="text-xs">
        Makes a draft Varaads campaign with the same {groups}, the ads that can run here, and their
        images. Nothing changes in {platform}, and later {platform} changes don&apos;t update the
        draft.
      </DialogDescription>
    </DialogHeader>
  )
}

/** "Copy to Varaads" for an imported campaign from any ad platform (one-time draft copy). */
export function CopyCampaignDialog(props: Props): React.JSX.Element {
  const { name, platform, groups, copied, suggestedBudgetInr, run } = props
  const [open, setOpen] = useState(false)
  const form = useForm<CopyFormInput, unknown, CopyFormValues>({
    resolver: zodResolver(CopyFormSchema),
    defaultValues: { vertical: '', budgetInr: suggestedBudgetInr },
  })
  function onOpenChange(next: boolean): void {
    if (run.busy) return
    if (next) run.reset()
    setOpen(next)
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Button
        size="sm"
        variant="outline"
        className="h-7 text-[11px]"
        onClick={() => onOpenChange(true)}
      >
        {copied ? 'Copy again' : 'Copy to Varaads'}
      </Button>
      <DialogContent className="sm:max-w-md">
        <DialogIntro name={name} platform={platform} groups={groups} />
        {run.result ? (
          <CopyResultView result={run.result} />
        ) : (
          <CopyCampaignForm form={form} run={run} onCancel={() => onOpenChange(false)} />
        )}
      </DialogContent>
    </Dialog>
  )
}
