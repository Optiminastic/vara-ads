'use client'

import Link from 'next/link'

import type { CampaignStatus } from '@prisma/client'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { useCampaignActions } from '@/hooks/useCampaignActions'
import { FilePenIcon, HourglassStartIcon, PauseIcon, PlayIcon, TrashIcon } from '@/icons'

interface Props {
  id: string
  status: CampaignStatus
}

const OUTLINE = 'h-8 gap-1 rounded-full border-[rgba(55,50,47,0.16)] bg-white px-3.5 text-xs'
const PRIMARY =
  'h-8 gap-1 rounded-full bg-[#37322F] px-3.5 text-xs text-[#FAFAF8] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(55,50,47,0.18)] hover:bg-[#2A2520]'

interface DeleteProps {
  busy: boolean
  onConfirm: () => void
}

function DeleteCampaignButton({ busy, onConfirm }: DeleteProps): React.JSX.Element {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          size="sm"
          variant="ghost"
          disabled={busy}
          className="h-8 gap-1 rounded-full px-3 text-xs text-[#C2410C] hover:bg-[#C2410C]/8 hover:text-[#9A2E07]"
        >
          <TrashIcon className="size-3" />
          Delete
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this campaign?</AlertDialogTitle>
          <AlertDialogDescription>
            The campaign and its settings are removed permanently. This can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep campaign</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} className="bg-[#C2410C] hover:bg-[#9A2E07]">
            Delete campaign
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export function CampaignActions({ id, status }: Props): React.JSX.Element {
  const { busy, setStatus, remove } = useCampaignActions(id)
  const canActivate = status === 'PAUSED' || status === 'DRAFT'
  const BusyOr = (Icon: React.ElementType): React.JSX.Element =>
    busy ? <HourglassStartIcon className="size-3" /> : <Icon className="size-3" />

  return (
    <div className="flex items-center gap-1.5">
      <Button asChild size="sm" variant="outline" className={OUTLINE}>
        <Link href={`/dashboard/campaigns/${id}/edit`}>
          <FilePenIcon className="size-3" />
          Edit
        </Link>
      </Button>
      {canActivate && (
        <Button size="sm" className={PRIMARY} disabled={busy} onClick={() => setStatus('ACTIVE')}>
          {BusyOr(PlayIcon)}
          Activate
        </Button>
      )}
      {status === 'ACTIVE' && (
        <Button
          size="sm"
          variant="outline"
          className={OUTLINE}
          disabled={busy}
          onClick={() => setStatus('PAUSED')}
        >
          {BusyOr(PauseIcon)}
          Pause
        </Button>
      )}
      <DeleteCampaignButton busy={busy} onConfirm={remove} />
    </div>
  )
}
