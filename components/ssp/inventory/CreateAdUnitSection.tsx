import { AdUnitTypeCard } from './AdUnitTypeCard'
import { DisplayAdIllustration } from './DisplayAdIllustration'
import { InArticleIllustration } from './InArticleIllustration'

/** Ads page "Create new ad unit": the ad types Varaads can serve on websites. */
export function CreateAdUnitSection(): React.JSX.Element {
  return (
    <section aria-labelledby="create-ad-unit">
      <h2
        id="create-ad-unit"
        className="mb-2.5 text-[15px] font-medium tracking-tight text-[#37322F]"
      >
        Create new ad unit
      </h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:max-w-3xl">
        <AdUnitTypeCard
          badge="Recommended"
          title="Display ads"
          description="A great all-rounder. Responsive, or any size you choose, for sidebars, headers and between sections."
          illustration={<DisplayAdIllustration />}
          href="/dashboard/ads/units/new/display"
        />
        <AdUnitTypeCard
          badge="For articles"
          title="In-article ads"
          description="Sits between the paragraphs of your articles. Match its font and colours to your site."
          illustration={<InArticleIllustration />}
          href="/dashboard/ads/units/new/in-article"
        />
      </div>
    </section>
  )
}
