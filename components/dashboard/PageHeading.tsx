import type { ReactNode } from "react"

interface PageHeadingProps {
  title: string
  accent: string
  subtitle: string
  action?: ReactNode
}

/** Title row used by the DSP dashboard pages ("Billing *summary*" style). */
export function PageHeading({ title, accent, subtitle, action }: PageHeadingProps): React.JSX.Element {
  return (
    <div className="flex items-end justify-between border-b border-[rgba(55,50,47,0.12)] pb-3 shadow-[0_1px_0_rgba(255,255,255,0.6)]">
      <div>
        <h1 className="text-[22px] font-medium tracking-tight text-[#37322F] leading-none">
          {title} <span className="font-instrument-serif italic font-normal text-[26px]">{accent}</span>
        </h1>
        <p className="text-[11px] text-muted-foreground mt-1.5">{subtitle}</p>
      </div>
      {action}
    </div>
  )
}
