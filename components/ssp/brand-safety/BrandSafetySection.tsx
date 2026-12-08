import { Card, CardContent } from '@/components/ui/card'

interface BrandSafetySectionProps {
  title: string
  description: string
  children: React.ReactNode
}

export function BrandSafetySection({
  title,
  description,
  children,
}: BrandSafetySectionProps): React.JSX.Element {
  return (
    <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <CardContent className="space-y-3 p-4 sm:p-5">
        <div>
          <h2 className="text-muted-foreground text-[10px] font-semibold tracking-widest uppercase">
            {title}
          </h2>
          <p className="text-muted-foreground/80 mt-1 text-[11px]">{description}</p>
        </div>
        {children}
      </CardContent>
    </Card>
  )
}
