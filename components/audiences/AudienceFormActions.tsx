import Link from 'next/link'

interface AudienceFormActionsProps {
  saving: boolean
  editing: boolean
  returnTo?: string | undefined
}

function submitLabel({ saving, editing, returnTo }: AudienceFormActionsProps): string {
  if (saving) return 'Saving…'
  if (editing) return 'Save changes'
  return returnTo ? 'Create and use in ad group' : 'Create audience'
}

/** Cancel + save buttons at the bottom of the audience form. */
export function AudienceFormActions(props: AudienceFormActionsProps): React.JSX.Element {
  return (
    <div className="flex justify-end gap-2 border-t border-[rgba(55,50,47,0.08)] pt-4">
      <Link
        href={props.returnTo ?? '/dashboard/audiences'}
        className="flex h-9 items-center rounded-md border border-[rgba(55,50,47,0.2)] bg-white px-4 text-xs font-medium text-[#37322F] hover:bg-[#F7F4F1]"
      >
        Cancel
      </Link>
      <button
        type="submit"
        disabled={props.saving}
        className="h-9 rounded-md bg-[#37322F] px-5 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] hover:bg-[#2A2622] disabled:opacity-60"
      >
        {submitLabel(props)}
      </button>
    </div>
  )
}
