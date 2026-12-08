interface CampaignEditSectionProps {
  title: string
  children: React.ReactNode
}

/** Titled block inside the campaign edit card. */
export function CampaignEditSection({
  title,
  children,
}: CampaignEditSectionProps): React.JSX.Element {
  return (
    <div className="space-y-2 border-b border-[rgba(55,50,47,0.07)] pb-3 last:border-0 last:pb-0">
      <h3 className="text-muted-foreground text-[10px] font-semibold tracking-widest uppercase">
        {title}
      </h3>
      {children}
    </div>
  )
}
