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

interface Props {
  busy: boolean
  onConfirm: () => void
  /** "Google Ads" or "Meta Ads". */
  platform?: string
}

/** "Disconnect" for an ad platform, confirmed in a dialog. */
export function DisconnectGoogleAdsButton({
  busy,
  onConfirm,
  platform = 'Google Ads',
}: Props): React.JSX.Element {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 text-[11px] text-[#C2410C]"
          disabled={busy}
        >
          Disconnect
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="sm:max-w-[420px]">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-[14px]">Disconnect {platform}?</AlertDialogTitle>
          <AlertDialogDescription className="text-xs">
            Varaads stops importing and deletes the campaigns, ads and images it copied. Nothing
            changes in your {platform} account.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-9 text-xs">Cancel</AlertDialogCancel>
          <AlertDialogAction
            className="h-9 bg-[#B91C1C] text-xs hover:bg-[#991B1B]"
            onClick={onConfirm}
          >
            Disconnect
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
