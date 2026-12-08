'use client'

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
import { TrashIcon } from '@/icons'

interface DeleteAdGroupButtonProps {
  busy: boolean
  onConfirm: () => void
}

/** "Delete" button for an ad group, confirmed in a dialog. */
export function DeleteAdGroupButton({
  busy,
  onConfirm,
}: DeleteAdGroupButtonProps): React.JSX.Element {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          size="sm"
          variant="ghost"
          className="h-8 gap-1 rounded-full px-3 text-xs text-[#C2410C] hover:bg-[#C2410C]/8 hover:text-[#9A2E07]"
          disabled={busy}
        >
          <TrashIcon className="size-3" />
          Delete
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="sm:max-w-[400px]">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-[14px]">
            Delete this ad group? This cannot be undone.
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
    </AlertDialog>
  )
}
