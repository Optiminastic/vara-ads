'use client'

import { Button } from '@/components/ui/button'

/** Opens the browser's print dialog, where the receipt can also be saved as a PDF. */
export function PrintButton(): React.JSX.Element {
  return (
    <Button
      type="button"
      size="sm"
      className="h-8 rounded-full bg-[#37322F] px-4 text-xs text-[#FAFAF8] hover:bg-[#2A2520] print:hidden"
      onClick={() => window.print()}
    >
      Print or save as PDF
    </Button>
  )
}
