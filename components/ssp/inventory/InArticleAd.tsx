import { adFontFace } from '@/lib/adFontFaces'

import { RoomIllustration } from './RoomIllustration'
import type { InArticleStyle } from './types'

interface InArticleAdProps {
  look: InArticleStyle
}

/** The sample native ad shown inside the article preview. */
export function InArticleAd({ look }: InArticleAdProps): React.JSX.Element {
  const face = adFontFace(look.font)
  return (
    <div
      className="relative my-6 overflow-hidden rounded-md border border-[rgba(55,50,47,0.14)]"
      style={{ backgroundColor: look.backgroundColor, ...face }}
    >
      <span className="absolute top-1.5 right-1.5 z-10 rounded bg-[#E8A33D] px-1 text-[8px] leading-[12px] font-bold text-[#37322F]">
        AD
      </span>
      <div className="aspect-[2/1] w-full">
        <RoomIllustration />
      </div>
      <div className="space-y-1 p-4">
        <p className="text-[19px] leading-tight" style={{ color: look.titleColor }}>
          The Sahyadri Monsoon Collection
        </p>
        <p className="text-[14px] leading-snug" style={{ color: look.descriptionColor }}>
          From teak lounge chairs to cosy sofas, find the right fit for your home this season.
        </p>
        <div className="flex items-end justify-between gap-3 pt-2">
          <span className="text-[13px]" style={{ color: look.descriptionColor }}>
            sahyadriliving.example
          </span>
          <span className="rounded bg-[#37322F] px-5 py-2 text-[14px] text-white">Shop now</span>
        </div>
      </div>
    </div>
  )
}
