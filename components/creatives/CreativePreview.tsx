'use client'

import { Label } from '@/components/ui/label'
import { CircleOpenArrowRight } from '@/icons'
import type { CreativeDraft } from '@/lib/creativeDraft'
import { parseSize } from '@/lib/creatives'
import { safeHref } from '@/lib/safeUrl'

import { CreativePreviewMedia } from './CreativePreviewMedia'
import { NativePreview } from './NativePreview'

interface Props {
  draft: CreativeDraft
  name: string
  clickUrl: string
}

/** The ad as it will look, at its real shape (audit #28). */
export function CreativePreview({ draft, name, clickUrl }: Props): React.JSX.Element {
  const slot = parseSize(draft.size)
  const href = safeHref(clickUrl)
  return (
    <div className="space-y-1.5">
      <Label className="text-[10px] tracking-widest uppercase">
        Preview · {slot.width}×{slot.height}
      </Label>
      <div className="flex justify-center rounded-md border border-[rgba(55,50,47,0.12)] bg-[#FAF8F5] p-3">
        {draft.format === 'NATIVE' ? (
          <NativePreview draft={draft} />
        ) : (
          <CreativePreviewMedia draft={draft} alt={name} />
        )}
      </div>
      {href && (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-muted-foreground flex items-center gap-1 truncate text-[10px] hover:text-[#37322F]"
        >
          <CircleOpenArrowRight className="size-2.5 shrink-0" />
          <span className="truncate">{clickUrl}</span>
        </a>
      )}
    </div>
  )
}
