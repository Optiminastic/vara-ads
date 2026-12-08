'use client'

import { useState } from 'react'

import { ChevronDownIcon } from '@/icons'

interface CollapsibleSectionProps {
  title: string
  defaultOpen?: boolean
  children: React.ReactNode
}

export function CollapsibleSection({
  title,
  defaultOpen = false,
  children,
}: CollapsibleSectionProps): React.JSX.Element {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <section className="border-b border-[rgba(55,50,47,0.08)]">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-5 py-4 text-[14px] font-medium text-[#37322F] hover:bg-[#FBFAF8]"
      >
        {title}
        <ChevronDownIcon className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="space-y-4 px-5 pb-5">{children}</div>}
    </section>
  )
}
