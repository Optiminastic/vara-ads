'use client'

import { Label } from '@/components/ui/label'
import type { AdDraftForm } from '@/hooks/useCampaignWizard'
import { CircleOpenArrowRight, ImageSparkleIcon } from '@/icons'
import { FORMAT_DIMS } from '@/lib/creatives'
import { safeHref } from '@/lib/safeUrl'

function isValidUrl(url: string): boolean {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

interface PreviewMediaProps {
  ad: AdDraftForm
  valid: boolean
}

function PreviewMedia({ ad, valid }: PreviewMediaProps): React.JSX.Element {
  if (!valid) {
    return (
      <div className="text-muted-foreground/70 absolute inset-0 flex flex-col items-center justify-center gap-1">
        <ImageSparkleIcon className="size-5" />
        <span className="text-[10px]">Asset preview</span>
      </div>
    )
  }
  if (ad.format === 'VIDEO') {
    return (
      <video
        src={ad.assetUrl}
        className="absolute inset-0 h-full w-full object-cover"
        muted
        loop
        autoPlay
        playsInline
      />
    )
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={ad.assetUrl}
      alt={ad.name}
      className="absolute inset-0 h-full w-full object-cover"
      onError={e => {
        ;(e.currentTarget as HTMLImageElement).style.display = 'none'
      }}
    />
  )
}

interface PreviewProps {
  ad: AdDraftForm
}

export function WizardAdPreview({ ad }: PreviewProps): React.JSX.Element {
  const { width, height } = FORMAT_DIMS[ad.format]
  const ratio = width / height
  const valid = isValidUrl(ad.assetUrl)
  const clickHref = safeHref(ad.clickUrl)

  return (
    <div className="space-y-1.5">
      <Label className="text-[10px] tracking-widest uppercase">Preview</Label>
      <div
        className="relative w-full overflow-hidden rounded-md border border-[rgba(55,50,47,0.12)] bg-[#F0ECE6]"
        style={{ aspectRatio: ratio }}
      >
        <PreviewMedia ad={ad} valid={valid} />
        <div className="absolute top-1.5 left-1.5 rounded-full bg-white/90 px-1.5 py-0.5 font-mono text-[8px] tracking-wider text-[#37322F] uppercase shadow-sm">
          {width}×{height}
        </div>
      </div>
      {valid && clickHref && (
        <a
          href={clickHref}
          target="_blank"
          rel="noopener noreferrer"
          className="text-muted-foreground flex items-center gap-1 truncate text-[10px] hover:text-[#37322F]"
        >
          <CircleOpenArrowRight className="size-2.5 shrink-0" />
          <span className="truncate">{ad.clickUrl}</span>
        </a>
      )}
    </div>
  )
}
