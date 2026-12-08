interface SspPageHeaderProps {
  title: string
  /** Italic serif word after the title, as on the other Varaads pages. */
  accent?: string
  subtitle: string
  children?: React.ReactNode
}

/** Title row of an SSP dashboard page, with optional actions on the right. */
export function SspPageHeader({
  title,
  accent,
  subtitle,
  children,
}: SspPageHeaderProps): React.JSX.Element {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[rgba(55,50,47,0.12)] pb-3 shadow-[0_1px_0_rgba(255,255,255,0.6)]">
      <div>
        <h1 className="text-[22px] leading-none font-medium tracking-tight text-[#37322F]">
          {title}
          {accent && (
            <>
              {' '}
              <span className="font-instrument-serif text-[26px] font-normal italic">{accent}</span>
            </>
          )}
        </h1>
        <p className="text-muted-foreground mt-1.5 text-[11px]">{subtitle}</p>
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  )
}
