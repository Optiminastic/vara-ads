interface Props {
  label: string
  children: React.ReactNode
}

/** A small "LABEL / value" pair on the settings cards. */
export function InfoField({ label, children }: Props): React.JSX.Element {
  return (
    <div className="min-w-0">
      <div className="text-muted-foreground text-[10px] tracking-widest uppercase">{label}</div>
      <div className="mt-1 truncate text-xs font-medium text-[#37322F] tabular-nums">
        {children}
      </div>
    </div>
  )
}
