import Link from 'next/link'

import { XmarkIcon } from '@/icons'

interface AdUnitEditorShellProps {
  title: string
  preview: React.ReactNode
  panel: React.ReactNode
  footer: React.ReactNode
}

/** Full-screen ad unit editor: preview on the left, settings on the right. */
export function AdUnitEditorShell({
  title,
  preview,
  panel,
  footer,
}: AdUnitEditorShellProps): React.JSX.Element {
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white">
      <header className="flex items-center gap-3 border-b border-[rgba(55,50,47,0.12)] px-4 py-3">
        <Link
          href="/dashboard/ads?tab=units"
          aria-label="Close"
          className="flex size-8 items-center justify-center rounded-full hover:bg-[#F0ECE6]"
        >
          <XmarkIcon className="size-4" />
        </Link>
        <h1 className="text-[17px] font-medium tracking-tight text-[#37322F]">{title}</h1>
      </header>
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <main className="min-h-[360px] min-w-0 flex-1 overflow-auto bg-[#FBFAF8]">{preview}</main>
        <aside className="flex w-full shrink-0 flex-col border-l border-[rgba(55,50,47,0.1)] bg-white md:w-[360px]">
          <div className="min-h-0 flex-1 overflow-y-auto">{panel}</div>
          <div className="flex items-center justify-end gap-2 border-t border-[rgba(55,50,47,0.1)] px-5 py-3">
            {footer}
          </div>
        </aside>
      </div>
    </div>
  )
}
