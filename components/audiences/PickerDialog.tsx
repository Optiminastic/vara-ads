"use client"

import type { ReactNode } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface PickerDialogProps {
  open: boolean
  title: string
  description: string
  wide?: boolean
  onCancel: () => void
  onConfirm: () => void
  children: ReactNode
}

/** Modal shell shared by every audience picker: title, body, Cancel / OK. */
export function PickerDialog({ open, title, description, wide, onCancel, onConfirm, children }: PickerDialogProps): React.JSX.Element {
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onCancel() }}>
      <DialogContent
        className={`gap-0 border-[rgba(55,50,47,0.12)] bg-[#FBFAF9] p-0 ${wide ? "sm:max-w-3xl" : "sm:max-w-lg"}`}
      >
        <DialogHeader className="border-b border-[rgba(55,50,47,0.08)] px-5 pb-3 pt-5">
          <DialogTitle className="text-[17px] font-medium tracking-tight text-[#37322F]">{title}</DialogTitle>
          <DialogDescription className="text-[11px]">{description}</DialogDescription>
        </DialogHeader>
        <div className="max-h-[65vh] overflow-y-auto px-5 py-4">{children}</div>
        <DialogFooter className="border-t border-[rgba(55,50,47,0.08)] px-5 py-3">
          <button
            type="button"
            onClick={onCancel}
            className="h-8 rounded-md border border-[rgba(55,50,47,0.2)] bg-white px-4 text-xs font-medium text-[#37322F] hover:bg-[#F7F4F1]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="h-8 rounded-md bg-[#37322F] px-5 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] hover:bg-[#2A2622]"
          >
            OK
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
