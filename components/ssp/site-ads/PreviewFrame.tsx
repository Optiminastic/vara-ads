import { AdOverlays } from './AdOverlays'
import { SampleAd } from './SampleAd'
import { SiteView } from './SiteView'
import type { PreviewDevice, SiteAdFormat, SitePreview } from './types'

interface PreviewFrameProps {
  preview: SitePreview | null
  loading: boolean
  domain: string
  device: PreviewDevice
  formats: SiteAdFormat[]
  vignetteKey: number
}

function Rail(): React.JSX.Element {
  return (
    <div className="hidden w-[130px] shrink-0 lg:block">
      <div className="sticky top-0 h-[min(600px,100%)]">
        <SampleAd shape="rail" label="Side rail" />
      </div>
    </div>
  )
}

/** The site in a phone or desktop frame, with sample ads for the formats that are on. */
export function PreviewFrame(props: PreviewFrameProps): React.JSX.Element {
  const { device, formats } = props
  const mobile = device === 'mobile'
  const rails = !mobile && formats.includes('SIDE_RAILS')
  return (
    <div className="flex min-h-0 flex-1 justify-center gap-3 overflow-hidden bg-[#F4F1EC] p-4">
      {rails && <Rail />}
      <div
        className={`relative h-full overflow-hidden border border-[rgba(55,50,47,0.14)] bg-white shadow-[0_12px_40px_-18px_rgba(55,50,47,0.35)] ${
          mobile
            ? 'w-[390px] max-w-full rounded-[28px] border-[6px] border-[#37322F]'
            : 'w-full max-w-[1100px] rounded-lg'
        }`}
      >
        <SiteView preview={props.preview} loading={props.loading} domain={props.domain} />
        {!props.loading && (
          <AdOverlays formats={formats} device={device} vignetteKey={props.vignetteKey} />
        )}
      </div>
      {rails && <Rail />}
    </div>
  )
}
