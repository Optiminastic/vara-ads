'use client'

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
import { TrashIcon } from '@/icons'

interface DeletePlacementDialogProps {
  name: string
  disabled: boolean
  onConfirm: () => void
}

/** Trash button that asks for confirmation before deleting an ad unit. */
export function DeletePlacementDialog({
  name,
  disabled,
  onConfirm,
}: DeletePlacementDialogProps): React.JSX.Element {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 hover:bg-[#FEE2E2] hover:text-[#B91C1C]"
          disabled={disabled}
          title="Delete"
        >
          <TrashIcon className="size-3.5" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="sm:max-w-[400px]">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-[14px]">
            Delete placement &quot;{name}&quot;?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-[12px]">
            This can&apos;t be undone.
          </AlertDialogDescription>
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
