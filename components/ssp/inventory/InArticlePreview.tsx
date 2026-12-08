import { InArticleAd } from './InArticleAd'
import type { InArticleStyle } from './types'

interface InArticlePreviewProps {
  look: InArticleStyle
}

const BEFORE =
  "Pune's first underground metro stretch opened to commuters this week, linking the old city with the IT corridor. Officials expect more than two lakh riders in the first month, and feeder buses will run every ten minutes from the busiest stations."
const AFTER =
  'City planners say the next phase will extend the line further east by 2028. Tickets start at ₹10, monthly passes are on sale at every station, and parking near stations is limited, so riders are encouraged to walk, cycle or take the feeder buses. Shops inside the stations open next month.'

/** "New in-article ad" preview: an article you can resize, with the ad between paragraphs. */
export function InArticlePreview({ look }: InArticlePreviewProps): React.JSX.Element {
  return (
    <div className="flex min-h-full items-start justify-center gap-6 p-6">
      <div className="w-full max-w-[560px]">
        <p className="mb-1 rounded bg-[#EDE8E1] px-3 py-1.5 text-[12px] text-[#37322F]/75">
          The ad takes the full width of your article and adjusts its height.
        </p>
        <div className="w-[520px] max-w-full min-w-[280px] resize-x overflow-auto rounded border-2 border-dashed border-[rgba(55,50,47,0.25)] bg-white p-5 text-[14px] leading-relaxed text-[#6B645E]">
          <p>{BEFORE}</p>
          <InArticleAd look={look} />
          <p>{AFTER}</p>
        </div>
      </div>
      <div className="hidden max-w-[180px] items-start gap-2 pt-16 text-[12.5px] leading-relaxed text-[#37322F]/80 lg:flex">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#37322F] text-[13px] font-semibold text-white">
          ?
        </span>
        Drag the bottom-right corner of the article to see how your ad looks on different screen
        sizes.
      </div>
    </div>
  )
}
