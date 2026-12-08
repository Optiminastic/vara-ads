interface SectionProps {
  icon: React.ElementType
  tint: string
  title: string
  badge?: React.ReactNode
  children: React.ReactNode
}

export function WizardStepSection({
  icon: Icon,
  tint,
  title,
  badge,
  children,
}: SectionProps): React.JSX.Element {
  return (
    <div className="space-y-2 border-b border-[rgba(55,50,47,0.07)] pb-3 last:border-0 last:pb-0">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className={`flex size-4 items-center justify-center rounded-md ${tint}`}>
            <Icon className="size-2.5" />
          </span>
          <h3 className="text-muted-foreground text-[10px] font-semibold tracking-widest uppercase">
            {title}
          </h3>
        </div>
        {badge}
      </div>
      {children}
    </div>
  )
}
