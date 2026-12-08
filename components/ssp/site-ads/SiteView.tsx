import type { SitePreview } from './types'

interface SiteViewProps {
  preview: SitePreview | null
  loading: boolean
  domain: string
}

function MockPage(): React.JSX.Element {
  return (
    <div aria-hidden className="h-full space-y-4 bg-white p-6">
      <div className="h-8 w-40 rounded bg-[#EDE8E1]" />
      <div className="h-40 rounded-lg bg-[#F4F1EC]" />
      {[90, 80, 95, 70, 85, 60].map((w, i) => (
        <div key={i} className="h-3 rounded bg-[#EDE8E1]" style={{ width: `${w}%` }} />
      ))}
      <div className="grid grid-cols-3 gap-3">
        {[0, 1, 2].map(i => (
          <div key={i} className="h-24 rounded-lg bg-[#F4F1EC]" />
        ))}
      </div>
    </div>
  )
}

interface LoadingViewProps {
  domain: string
}

function LoadingView({ domain }: LoadingViewProps): React.JSX.Element {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 bg-white text-center">
      <span className="size-8 animate-spin rounded-full border-2 border-[#E8A33D] border-t-transparent" />
      <p className="text-[12px] text-[#37322F]/70">Loading {domain} and finding places for ads…</p>
    </div>
  )
}

/** The publisher's own site inside the preview, or a stand-in while it can't load. */
export function SiteView({ preview, loading, domain }: SiteViewProps): React.JSX.Element {
  if (loading || !preview) {
    return <LoadingView domain={domain} />
  }
  if (preview.mode === 'frame') {
    return (
      <iframe
        title={`Preview of ${domain}`}
        src={preview.url}
        className="h-full w-full border-0 bg-white"
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        referrerPolicy="no-referrer"
      />
    )
  }
  if (preview.mode === 'snapshot') {
    // A copy of the home page; no allow-same-origin, so its scripts can't reach Varaads.
    return (
      <iframe
        title={`Preview of ${domain}`}
        srcDoc={preview.html}
        className="h-full w-full border-0 bg-white"
        sandbox="allow-scripts"
      />
    )
  }
  return (
    <div className="relative h-full">
      <MockPage />
      <div className="absolute inset-x-4 top-4 z-10 rounded-lg border border-[#C2410C]/25 bg-[#FFF7ED] p-3 text-[11px] text-[#9A3412] shadow">
        We couldn&apos;t load {preview.url}: {preview.message}. Showing a sample page so you can
        still see how the ads look.
      </div>
    </div>
  )
}
