import { CircleCheckIcon, TriangleWarningIcon } from '@/icons'
import type { CreativeDraft } from '@/lib/creativeDraft'
import { fitsSlot, parseSize } from '@/lib/creatives'

interface Props {
  draft: CreativeDraft
}

interface LineProps {
  ok: boolean
  children: React.ReactNode
}

function Line({ ok, children }: LineProps): React.JSX.Element {
  const Icon = ok ? CircleCheckIcon : TriangleWarningIcon
  return (
    <p className={`flex items-start gap-1 text-[10px] ${ok ? 'text-[#15803D]' : 'text-[#B45309]'}`}>
      <Icon className="mt-px size-3 shrink-0" />
      <span>{children}</span>
    </p>
  )
}

/** What the size check found (audit #25). */
export function CreativeMediaStatus({ draft }: Props): React.JSX.Element {
  const slot = parseSize(draft.size)
  const want = `${slot.width}×${slot.height}`
  const c = draft.checked
  if (draft.format === 'HTML5') {
    return (
      <p className="text-muted-foreground text-[10px]">
        Link to your HTML5 ad page; it shows in a {want} frame.
      </p>
    )
  }
  if (!draft.assetUrl) {
    return (
      <p className="text-muted-foreground text-[10px]">Needs a {want} file (or 2× that size).</p>
    )
  }
  if (!c || c.url !== draft.assetUrl)
    return <p className="text-muted-foreground text-[10px]">Checking the file…</p>
  if ('failed' in c) {
    return (
      <Line ok={false}>
        This link doesn&apos;t open as an image or video. Use a direct link to the file (ending in
        .png, .jpg, .gif, .webp or .mp4), or upload it.
      </Line>
    )
  }
  const got = `${c.size.width}×${c.size.height}`
  if (fitsSlot(c.size, slot))
    return (
      <Line ok>
        The file is {got}: it fits a {want} ad.
      </Line>
    )
  return (
    <Line ok={false}>
      The file is {got}. A {want} ad needs a file of that shape, at that size or larger. Pick
      another size or another file.
    </Line>
  )
}
