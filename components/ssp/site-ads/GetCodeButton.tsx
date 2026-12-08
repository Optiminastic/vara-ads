'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { CopyIcon } from '@/icons'

import { AdCodeDialog } from './AdCodeDialog'

export function GetCodeButton(): React.JSX.Element {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button
        variant="ghost"
        onClick={() => setOpen(true)}
        className="h-8 gap-1.5 px-2 text-[13px] font-medium text-[#37322F] hover:bg-[#F0ECE6]"
      >
        <CopyIcon className="size-4" />
        Copy Varaads code
      </Button>
      <AdCodeDialog open={open} site={null} onOpenChange={setOpen} />
    </>
  )
}
