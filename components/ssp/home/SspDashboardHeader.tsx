import Link from 'next/link'

import { Sparkles } from 'lucide-react'

import { Button } from '@/components/ui/button'

interface DashboardHeaderProps {
  firstName: string
}

/** Greeting and the "Create ad unit" button at the top of the SSP dashboard. */
export function DashboardHeader({ firstName }: DashboardHeaderProps): React.JSX.Element {
  return (
    <div className="flex items-end justify-between border-b border-[rgba(55,50,47,0.12)] pb-3 shadow-[0_1px_0_rgba(255,255,255,0.6)]">
      <div>
        <h1 className="text-[22px] leading-none font-medium tracking-tight text-[#37322F]">
          Good day,{' '}
          <span className="font-instrument-serif text-[26px] font-normal italic">{firstName}</span>
        </h1>
        <p className="text-muted-foreground mt-1.5 text-[11px]">
          Live publisher inventory performance.
        </p>
      </div>
      <Button
        asChild
        size="sm"
        className="h-8 gap-1.5 rounded-full bg-[#37322F] px-4 text-xs text-[#FAFAF8] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(55,50,47,0.18)] hover:bg-[#2A2520]"
      >
        <Link href="/dashboard/ads">
          <Sparkles className="size-3" />
          Create ad unit
        </Link>
      </Button>
    </div>
  )
}
