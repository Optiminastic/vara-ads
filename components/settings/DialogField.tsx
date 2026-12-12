import { Label } from '@/components/ui/label'

interface Props {
  id: string
  label: string
  error?: string | undefined
  hint?: string
  children: React.ReactNode
}

/** Label, input and its error message, linked for screen readers. */
export function DialogField({ id, label, error, hint, children }: Props): React.JSX.Element {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs text-[#37322F]">
        {label}
      </Label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-[11px] text-[#B91C1C]">
          {error}
        </p>
      ) : (
        hint && <p className="text-muted-foreground text-[11px]">{hint}</p>
      )}
    </div>
  )
}
