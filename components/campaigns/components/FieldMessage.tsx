interface Props {
  error?: string | undefined
  hint?: string | undefined
}

/** The field's error in red (audit #30), otherwise its hint. */
export function FieldMessage({ error, hint }: Props): React.JSX.Element | null {
  if (error) {
    return (
      <p role="alert" className="text-[10px] font-medium text-red-600">
        {error}
      </p>
    )
  }
  return hint ? <p className="text-muted-foreground text-[10px]">{hint}</p> : null
}
