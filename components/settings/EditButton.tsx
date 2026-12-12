import { Button } from '@/components/ui/button'
import { FilePenIcon } from '@/icons'

interface Props {
  label: string
  onClick: () => void
}

export function EditButton({ label, onClick }: Props): React.JSX.Element {
  return (
    <Button
      type="button"
      variant="outline"
      onClick={onClick}
      aria-label={label}
      className="h-7 shrink-0 gap-1 border-[rgba(55,50,47,0.2)] bg-white px-2 text-[11px]"
    >
      <FilePenIcon className="size-3" />
      Edit
    </Button>
  )
}
