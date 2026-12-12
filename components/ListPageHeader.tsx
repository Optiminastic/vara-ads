import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { BoxPlusIcon } from '@/icons'

interface Props {
  title: string
  shown: number
  total: number
  newHref: string
  newLabel: string
  /** The page's ListToolbar. */
  toolbar: React.ReactNode
}

/** Title, "3 of 12" count, toolbar and the New button: shared by every list page. */
export function ListPageHeader({
  title,
  shown,
  total,
  newHref,
  newLabel,
  toolbar,
}: Props): React.JSX.Element {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(55,50,47,0.12)] pb-3 shadow-[0_1px_0_rgba(255,255,255,0.6)]">
      <div className="shrink-0">
        <h1 className="text-[22px] leading-none font-medium tracking-tight text-[#37322F]">
          <span className="font-instrument-serif text-[26px] font-normal italic">{title}</span>
        </h1>
        <p className="text-muted-foreground mt-1.5 text-[11px]">
          {shown === total ? `${total} total` : `${shown} of ${total}`}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2">
        {toolbar}
        <Button
          asChild
          size="sm"
          className="h-8 gap-1.5 rounded-full bg-[#37322F] px-4 text-xs text-[#FAFAF8] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(55,50,47,0.18)] hover:bg-[#2A2520]"
        >
          <Link href={newHref}>
            <BoxPlusIcon className="size-3" />
            {newLabel}
          </Link>
        </Button>
      </div>
    </div>
  )
}
