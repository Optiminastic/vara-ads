'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { ArrowLeft, ArrowRight, Loader2, Sparkles } from 'lucide-react'

import { Button } from '@/components/ui/button'
import type { LaunchChoice } from '@/hooks/useCampaignWizard'
import { formatSavedAgo } from '@/hooks/useWizardAutosave'
import { fieldsToFix } from '@/lib/wizardFieldErrors'

import { CAMPAIGN_FORM_STEPS } from './CampaignFormSteps'

const PRIMARY_CLASS =
  'h-8 gap-1.5 rounded-full bg-[#37322F] px-5 text-xs text-[#FAFAF8] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(55,50,47,0.18)] hover:bg-[#2A2520]'

interface SavedTagProps {
  saving: boolean
  failed: boolean
  savedAt: number | null
  invalidCount: number
}

function SavedTag({
  saving,
  failed,
  savedAt,
  invalidCount,
}: SavedTagProps): React.JSX.Element | null {
  const [, force] = useState(0)
  useEffect(() => {
    const t = setInterval(() => force(n => n + 1), 30_000)
    return (): void => clearInterval(t)
  }, [])
  if (failed) {
    return (
      <span role="status" className="text-[10px] font-medium text-[#B45309]">
        Not saved · retrying…
      </span>
    )
  }
  if (saving) return <span className="text-muted-foreground text-[10px] italic">Saving…</span>
  if (!savedAt) return null
  return (
    <span className="text-muted-foreground text-[10px]">
      Saved · {formatSavedAgo(savedAt)}
      {invalidCount > 0 && <span className="text-[#B45309]"> · {fieldsToFix(invalidCount)}</span>}
    </span>
  )
}

interface BackButtonProps {
  step: number
  back: () => void
}

function BackButton({ step, back }: BackButtonProps): React.JSX.Element {
  const router = useRouter()
  if (step === 1) {
    return (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-8 rounded-full px-4 text-xs"
        onClick={() => router.back()}
      >
        Cancel
      </Button>
    )
  }
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="h-8 gap-1.5 rounded-full px-4 text-xs"
      onClick={back}
    >
      <ArrowLeft className="size-3" /> Back
    </Button>
  )
}

interface ForwardButtonProps {
  step: number
  loading: boolean
  /** Why Launch is unavailable (e.g. not enough funds), or '' when it can launch. */
  launchBlocked: string
  next: () => void
  submit: (status: LaunchChoice) => Promise<void>
}

const SECONDARY_CLASS =
  'h-8 rounded-full border-[rgba(55,50,47,0.16)] bg-white px-4 text-xs text-[#37322F]'

function ForwardButton({
  step,
  loading,
  launchBlocked,
  next,
  submit,
}: ForwardButtonProps): React.JSX.Element {
  if (step < 5) {
    return (
      <Button size="sm" className={PRIMARY_CLASS} onClick={next}>
        Continue to {CAMPAIGN_FORM_STEPS[step]?.label} <ArrowRight className="size-3" />
      </Button>
    )
  }
  return (
    <div className="flex items-center gap-2">
      <Button
        size="sm"
        variant="outline"
        disabled={loading}
        className={SECONDARY_CLASS}
        onClick={() => void submit('DRAFT')}
      >
        Save as draft
      </Button>
      <Button
        size="sm"
        disabled={loading || launchBlocked !== ''}
        title={launchBlocked || undefined}
        className={PRIMARY_CLASS}
        onClick={() => void submit('ACTIVE')}
      >
        {loading ? <Loader2 className="size-3 animate-spin" /> : <Sparkles className="size-3" />}
        Launch campaign
      </Button>
    </div>
  )
}

interface CampaignFormFooterProps extends ForwardButtonProps {
  saving: boolean
  failed: boolean
  savedAt: number | null
  invalidCount: number
  back: () => void
}

/** Back/Cancel, autosave status and Continue/Launch buttons under the campaign wizard. */
export function CampaignFormFooter({
  saving,
  failed,
  savedAt,
  invalidCount,
  back,
  ...forward
}: CampaignFormFooterProps): React.JSX.Element {
  return (
    <div className="flex items-center justify-between border-t border-[rgba(55,50,47,0.08)] pt-2.5">
      <div className="flex items-center gap-2">
        <BackButton step={forward.step} back={back} />
        <SavedTag saving={saving} failed={failed} savedAt={savedAt} invalidCount={invalidCount} />
      </div>

      <ForwardButton {...forward} />
    </div>
  )
}
