"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { WalletIcon, BankIcon, CardIcon, PhoneIcon } from "@/icons"
import { DemoTopUpButton } from "@/components/dashboard/DemoTopUpButton"
import { FUNDING_METHODS, type FundingMethod, type FundingMethodId } from "./types"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const ICONS_BY_ID: Record<FundingMethodId, React.ElementType> = {
  upi: PhoneIcon,
  card: CardIcon,
  netbanking: BankIcon,
}

export function AddFundsDialog({ open, onOpenChange }: Props): React.JSX.Element {
  const isDev = process.env.NODE_ENV !== "production"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px] gap-0 p-0 overflow-hidden">
        <DialogHeader className="border-b border-[rgba(55,50,47,0.12)] px-5 py-3.5 bg-[#FFFFFF]">
          <div className="flex items-center gap-1.5">
            <WalletIcon className="size-4" />
            <DialogTitle className="text-[13px] font-medium tracking-tight text-[#37322F]">
              Add funds to your wallet
            </DialogTitle>
          </div>
          <DialogDescription className="text-[11px] text-muted-foreground">
            Your wallet is a prepaid INR balance used for ad spend.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 p-4">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {FUNDING_METHODS.map((m) => (
              <MethodTile key={m.id} method={m} />
            ))}
          </div>
          <p className="rounded-md border border-dashed border-[rgba(55,50,47,0.18)] bg-[#ECEAE2]/50 px-3 py-2 text-[11px] leading-relaxed text-muted-foreground">
            UPI, card and net banking payments are coming soon.
          </p>
          {isDev && (
            <div className="flex items-center justify-between gap-2 rounded-md border border-[rgba(55,50,47,0.12)] px-3 py-2">
              <span className="text-[11px] text-muted-foreground">Development only: add demo balance</span>
              <DemoTopUpButton />
            </div>
          )}
        </div>

        <DialogFooter className="border-t border-[rgba(55,50,47,0.12)] px-5 py-3 bg-[#FFFFFF]">
          <Button variant="ghost" className="h-7 text-xs" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function MethodTile({ method }: { method: FundingMethod }): React.JSX.Element {
  const Icon = ICONS_BY_ID[method.id]
  return (
    <div className="flex flex-col gap-2 rounded-md border border-[rgba(55,50,47,0.12)] bg-white px-3 py-2.5 opacity-70">
      <div className="flex items-center justify-between">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#ECEAE2] text-[#1F40CD]">
          <Icon className="size-3.5" />
        </div>
        <Badge
          variant="outline"
          className="h-3.5 px-1 text-[9px] uppercase tracking-widest bg-white/60 border-[rgba(55,50,47,0.16)] text-muted-foreground"
        >
          Soon
        </Badge>
      </div>
      <div className="text-[12px] font-medium text-[#37322F] leading-tight">{method.name}</div>
      <div className="text-[10px] text-muted-foreground leading-snug">{method.description}</div>
    </div>
  )
}
