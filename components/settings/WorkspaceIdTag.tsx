import { CopyIdButton } from './CopyIdButton'

interface Props {
  id: string
}

/** The full workspace ID, shown the same way everywhere, with a copy button (audit #39). */
export function WorkspaceIdTag({ id }: Props): React.JSX.Element {
  return (
    <span className="inline-flex max-w-full min-w-0 items-center gap-1">
      <span className="truncate font-mono text-xs font-medium text-[#37322F]" title={id}>
        {id}
      </span>
      <CopyIdButton value={id} label="workspace ID" />
    </span>
  )
}
