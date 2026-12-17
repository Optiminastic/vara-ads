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
import { useCopyGoogleAdsCampaign } from '@/hooks/useCopyGoogleAdsCampaign'

import { CopyCampaignForm } from './CopyCampaignForm'
import { CopyResultView } from './CopyResultView'
import {
  type CopyFormInput,
  CopyFormSchema,
  type CopyFormValues,
  type ImportedCampaignRow,
  isSearchCampaign,
  suggestedBudgetInr,
} from './importedTypes'

interface Props {
  campaign: ImportedCampaignRow
  currency: string
}

function DialogIntro({ name }: { name: string }): React.JSX.Element {
  return (
    <DialogHeader>
      <DialogTitle className="text-[15px] font-medium text-[#37322F]">
        Copy “{name}” to Varaads
      </DialogTitle>
      <DialogDescription className="text-xs">
        Makes a draft Varaads campaign with the same ad groups, the ads that can run here, and their
        images. Nothing changes in Google Ads, and later Google changes don&apos;t update the draft.
      </DialogDescription>
    </DialogHeader>
  )
}

/** "Copy to Varaads": makes a one-time draft copy of a Google Ads campaign. */
export function CopyCampaignButton({ campaign, currency }: Props): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const run = useCopyGoogleAdsCampaign(campaign.id)
  const form = useForm<CopyFormInput, unknown, CopyFormValues>({
    resolver: zodResolver(CopyFormSchema),
    defaultValues: { vertical: '', budgetInr: suggestedBudgetInr(campaign, currency) },
  })
  if (isSearchCampaign(campaign)) {
    return (
      <span className="text-muted-foreground text-[11px]">
        Search ads can&apos;t run on Varaads
      </span>
    )
  }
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
        {campaign.copiedCampaignId ? 'Copy again' : 'Copy to Varaads'}
      </Button>
      <DialogContent className="sm:max-w-md">
        <DialogIntro name={campaign.name} />
        {run.result ? (
          <CopyResultView result={run.result} />
        ) : (
          <CopyCampaignForm form={form} run={run} onCancel={() => onOpenChange(false)} />
        )}
      </DialogContent>
    </Dialog>
  )
}
