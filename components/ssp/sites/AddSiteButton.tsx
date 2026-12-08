'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { BoxPlusIcon } from '@/icons'

import { SiteDialog } from './SiteDialog'

export function AddSiteButton(): React.JSX.Element {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button
        size="sm"
        onClick={() => setOpen(true)}
        className="h-8 gap-1.5 rounded-full bg-[#37322F] px-4 text-xs text-[#FAFAF8] hover:bg-[#2A2520]"
      >
        <BoxPlusIcon className="size-3" />
        Add site
      </Button>
      <SiteDialog open={open} site={null} onOpenChange={setOpen} />
    </>
  )
}
