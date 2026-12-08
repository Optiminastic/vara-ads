import { TriangleWarningIcon } from '@/icons'

interface EditorErrorProps {
  message: string
}

export function EditorError({ message }: EditorErrorProps): React.JSX.Element | null {
  if (!message) return null
  return (
    <div
      role="alert"
      className="mx-5 my-4 flex items-start gap-2 rounded-md border border-[#B91C1C]/30 bg-[#FEF2F2] p-2.5 text-[11.5px] text-[#991B1B]"
    >
      <TriangleWarningIcon className="mt-0.5 size-3.5 shrink-0" />
      <span>{message}</span>
    </div>
  )
}
