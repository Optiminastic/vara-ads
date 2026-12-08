'use client'

import Link from 'next/link'
import { useState } from 'react'

import { useSiteAdSettings } from '@/hooks/useSiteAdSettings'
import { useSitePreview } from '@/hooks/useSitePreview'
import { XmarkIcon } from '@/icons'

import { AdCodeDialog } from './AdCodeDialog'
import { AdSettingsPanel } from './AdSettingsPanel'
import { PreviewFrame } from './PreviewFrame'
import { PreviewToolbar } from './PreviewToolbar'
import type { PreviewDevice, SiteAdsRow } from './types'

interface SitePreviewScreenProps {
  site: SiteAdsRow
}

interface PreviewHeaderProps {
  domain: string
}

function PreviewHeader({ domain }: PreviewHeaderProps): React.JSX.Element {
  return (
    <header className="flex items-center gap-3 border-b border-[rgba(55,50,47,0.12)] px-4 py-2.5">
      <Link
        href="/dashboard/ads"
        aria-label="Close preview"
        className="flex size-8 items-center justify-center rounded-full hover:bg-[#F0ECE6]"
      >
        <XmarkIcon className="size-4" />
      </Link>
      <h1 className="truncate text-[16px] font-medium tracking-tight text-[#37322F]">
        Ad settings preview <span className="text-[#37322F]/40">|</span> {domain}
      </h1>
    </header>
  )
}

/** Full-screen "Ad settings preview" for one site, like AdSense's. */
export function SitePreviewScreen({ site }: SitePreviewScreenProps): React.JSX.Element {
  const [device, setDevice] = useState<PreviewDevice>('desktop')
  const [codeOpen, setCodeOpen] = useState(false)
  const [vignetteKey, setVignetteKey] = useState(0)
  const { preview, loading, reload } = useSitePreview(site.id, site.url)
  const settings = useSiteAdSettings(site.id, { autoAds: site.autoAds, formats: site.formats })
  const shown = settings.draft.autoAds ? settings.draft.formats : []

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white">
      <PreviewHeader domain={site.domain} />
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <div className="flex min-h-[420px] min-w-0 flex-1 flex-col">
          <PreviewToolbar
            url={preview?.url ?? site.url}
            codeVerified={site.codeVerified}
            device={device}
            onDevice={setDevice}
            onReload={reload}
            onGetCode={() => setCodeOpen(true)}
          />
          <PreviewFrame
            preview={preview}
            loading={loading}
            domain={site.domain}
            device={device}
            formats={shown}
            vignetteKey={vignetteKey}
          />
        </div>
        <AdSettingsPanel settings={settings} onShowVignette={() => setVignetteKey(k => k + 1)} />
      </div>
      <AdCodeDialog open={codeOpen} site={site} onOpenChange={setCodeOpen} />
    </div>
  )
}
