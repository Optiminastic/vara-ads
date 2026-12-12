'use client'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  formId: string
  saving: boolean
  error: string | null
  children: React.ReactNode
}

/** Shared frame for the small edit dialogs on the settings page. */
export function SettingsDialog(props: Props): React.JSX.Element {
  const { open, onOpenChange, title, description, formId, saving, error, children } = props
  return (
    <Dialog open={open} onOpenChange={next => !saving && onOpenChange(next)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-[15px] font-medium text-[#37322F]">{title}</DialogTitle>
          <DialogDescription className="text-xs">{description}</DialogDescription>
        </DialogHeader>
        {children}
        {error && (
          <p role="alert" className="text-xs text-[#B91C1C]">
            {error}
          </p>
        )}
        <DialogFooter>
          <Button
            variant="ghost"
            className="h-9 text-xs"
            disabled={saving}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form={formId}
            disabled={saving}
            className="h-9 bg-[#37322F] text-xs text-white hover:bg-[#37322F]/90"
          >
            {saving ? 'Saving…' : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
