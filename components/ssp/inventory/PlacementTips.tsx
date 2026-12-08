import { LightbulbIcon } from '@/icons'

import { DisplayPlacementArt } from './DisplayPlacementArt'
import { InArticlePlacementArt } from './InArticlePlacementArt'

type TipsKind = 'display' | 'in-article'

interface PlacementTipsProps {
  kind: TipsKind
}

const TIPS: Record<TipsKind, { body: string; important: string }> = {
  'in-article': {
    body: "Place the ad inside any of your pages that have text. We suggest 2 paragraphs below the start of the article. Don't place it in the sidebar, as this can lower how well it performs.",
    important:
      "If you'd like to place more than one ad, leave enough content between ads so your readers aren't disrupted.",
  },
  display: {
    body: 'Place the ad where readers look: near the top of your content, or in the sidebar next to it. Ads that are seen without scrolling usually earn more. Avoid the very bottom of the page and empty areas.',
    important:
      "Don't put ads where they can be clicked by accident, such as right next to buttons, menus or download links.",
  },
}

/** "Tips on placement" card with a graphic, shown on the code generator page. */
export function PlacementTips({ kind }: PlacementTipsProps): React.JSX.Element {
  const tip = TIPS[kind]
  return (
    <section className="grid items-center gap-6 rounded-xl border border-[rgba(55,50,47,0.12)] bg-white p-6 md:grid-cols-[1fr_300px]">
      <div>
        <h3 className="flex items-center gap-2 text-[13px] font-semibold text-[#37322F]">
          <LightbulbIcon className="size-[18px] text-[#E8A33D]" />
          Tips on placement
        </h3>
        <p className="mt-3 text-[13px] leading-relaxed text-[#37322F]">{tip.body}</p>
        <p className="mt-3 rounded-md bg-[#FDF0E3] px-3 py-2.5 text-[12.5px] leading-relaxed text-[#37322F]">
          <span className="font-semibold">Important:</span> {tip.important}
        </p>
      </div>
      <div className="flex justify-center">
        {kind === 'in-article' ? <InArticlePlacementArt /> : <DisplayPlacementArt />}
      </div>
    </section>
  )
}
