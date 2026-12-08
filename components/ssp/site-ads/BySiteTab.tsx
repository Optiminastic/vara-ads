import { GetCodeButton } from './GetCodeButton'
import { ManageSitesIllustration } from './ManageSitesIllustration'
import { SiteAdsTable } from './SiteAdsTable'
import type { SiteAdsRow } from './types'

interface BySiteTabProps {
  sites: SiteAdsRow[]
}

export function BySiteTab({ sites }: BySiteTabProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-5 py-2">
      <div className="flex items-center justify-between gap-6">
        <div className="max-w-xl">
          <h2 className="text-[22px] font-medium tracking-tight text-[#37322F]">
            Manage ads for your site
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[#37322F]/65">
            Let Varaads place ads for you. Turn on Auto ads for a site, pick the formats you like
            (side rails, anchors, in-page, vignette) and preview them on your own pages.
          </p>
          <div className="mt-3 -ml-2">
            <GetCodeButton />
          </div>
        </div>
        <div className="hidden sm:block">
          <ManageSitesIllustration />
        </div>
      </div>
      <div>
        <h3 className="mb-2.5 text-[15px] font-medium tracking-tight text-[#37322F]">Your sites</h3>
        <SiteAdsTable sites={sites} />
      </div>
    </div>
  )
}
