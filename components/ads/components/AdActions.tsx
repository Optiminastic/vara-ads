'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { toast } from 'sonner'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { HourglassStartIcon, TrashIcon } from '@/icons'
import { deleteCreative } from '@/services/creatives'

interface Props {
  id: string
}

interface DeleteCreativeContentProps {
  onConfirm: () => void
}

function DeleteCreativeContent({ onConfirm }: DeleteCreativeContentProps): React.JSX.Element {
  return (
    <AlertDialogContent className="sm:max-w-[400px]">
      <AlertDialogHeader>
        <AlertDialogTitle className="text-[14px]">
          Delete this creative? This cannot be undone.
        </AlertDialogTitle>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel className="h-9 text-xs">Cancel</AlertDialogCancel>
        <AlertDialogAction
          className="h-9 bg-[#B91C1C] text-xs hover:bg-[#991B1B]"
          onClick={onConfirm}
        >
          Delete
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  )
}

export function AdActions({ id }: Props): React.JSX.Element {
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  const handleDelete = async (): Promise<void> => {
    setBusy(true)
    try {
      await deleteCreative(id)
      toast('Creative deleted')
      router.push('/dashboard/ads')
      router.refresh()
    } catch {
      toast.error('Something went wrong', { description: 'Could not delete the creative.' })
      setBusy(false)
    }
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          size="sm"
          variant="ghost"
          className="h-8 gap-1 rounded-full px-3 text-xs text-[#C2410C] hover:bg-[#C2410C]/8 hover:text-[#9A2E07]"
          disabled={busy}
        >
          {busy ? <HourglassStartIcon className="size-3" /> : <TrashIcon className="size-3" />}
          Delete
        </Button>
      </AlertDialogTrigger>
      <DeleteCreativeContent onConfirm={() => void handleDelete()} />
    </AlertDialog>
  )
}
