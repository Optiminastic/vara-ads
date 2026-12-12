import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface Props {
  title: string
  note?: string
  children: React.ReactNode
}

/** The card frame around every list. */
export function ListCard({ title, note, children }: Props): React.JSX.Element {
  return (
    <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <CardHeader className="flex flex-row items-center justify-between border-b border-[rgba(55,50,47,0.12)] px-3 py-2">
        <CardTitle className="text-muted-foreground text-[11px] font-medium tracking-widest uppercase">
          {title}
        </CardTitle>
        {note && <span className="text-muted-foreground text-[10px] tabular-nums">{note}</span>}
      </CardHeader>
      <CardContent className="p-0">{children}</CardContent>
    </Card>
  )
}
