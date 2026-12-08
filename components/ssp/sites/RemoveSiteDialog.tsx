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
} from '@/components/ui/alert-dialog'

interface RemoveSiteDialogProps {
  domain: string | null
  busy: boolean
  onCancel: () => void
  onConfirm: () => void
}

export function RemoveSiteDialog({
  domain,
  busy,
  onCancel,
  onConfirm,
}: RemoveSiteDialogProps): React.JSX.Element {
  return (
    <AlertDialog
      open={domain !== null}
      onOpenChange={open => {
        if (!open && !busy) onCancel()
      }}
    >
      <AlertDialogContent className="sm:max-w-[400px]">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-[14px]">Remove {domain}?</AlertDialogTitle>
          <AlertDialogDescription className="text-[12px]">
            Ads stop showing on this site. You can add it again later, but it will be reviewed
            again.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-9 text-xs" disabled={busy}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            className="h-9 bg-[#B91C1C] text-xs hover:bg-[#991B1B]"
            disabled={busy}
            onClick={e => {
              e.preventDefault()
              onConfirm()
            }}
          >
            {busy ? 'Removing…' : 'Remove site'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
