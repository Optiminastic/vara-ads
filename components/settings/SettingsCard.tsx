import { Card, CardContent } from '@/components/ui/card'

interface Props {
  title: string
  icon: React.ReactNode
  action?: React.ReactNode
  children: React.ReactNode
}

/** Card frame shared by the profile and workspace cards. */
export function SettingsCard({ title, icon, action, children }: Props): React.JSX.Element {
  return (
    <Card className="h-full gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <div className="flex items-center justify-between gap-2 border-b border-[rgba(55,50,47,0.12)] px-3.5 py-2">
        <div className="flex items-center gap-1.5">
          {icon}
          <h3 className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">
            {title}
          </h3>
        </div>
        {action}
      </div>
      <CardContent className="p-4">{children}</CardContent>
    </Card>
  )
}
