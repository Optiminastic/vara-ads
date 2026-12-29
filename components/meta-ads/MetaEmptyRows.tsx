interface Props {
  what: string
}

export function MetaEmptyRows({ what }: Props): React.JSX.Element {
  return (
    <p className="text-muted-foreground px-3 py-4 text-xs">
      No {what} imported from this ad account yet.
    </p>
  )
}
