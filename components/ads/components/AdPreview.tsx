'use client'

import { useEffect, useState } from 'react'

import type { CreativeFormat } from '@prisma/client'

import { ImageSparkleIcon } from '@/icons'
import { FORMAT_DIMS } from '@/lib/creatives'

interface Props {
  format: CreativeFormat
  assetUrl: string
  name: string
  compact?: boolean
  /** The creative's chosen size; falls back to the format's default. */
  width?: number
  height?: number
}

function isValidUrl(url: string): boolean {
  // Files uploaded to the Asset library are served from our own API.
  if (url.startsWith('/api/assets/')) return true
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

interface MediaProps {
  format: CreativeFormat
  assetUrl: string
  name: string
  onFail: () => void
}

function AssetMedia({ format, assetUrl, name, onFail }: MediaProps): React.JSX.Element {
  const cls = 'absolute inset-0 h-full w-full object-cover'
  if (format === 'VIDEO') {
    return <video src={assetUrl} className={cls} muted loop autoPlay playsInline onError={onFail} />
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={assetUrl} alt={name} className={cls} onError={onFail} />
}

interface EmptyProps {
  compact: boolean
  failed: boolean
}

function EmptyMedia({ compact, failed }: EmptyProps): React.JSX.Element {
  return (
    <div className="text-muted-foreground/70 absolute inset-0 flex flex-col items-center justify-center gap-1">
      <ImageSparkleIcon className={compact ? 'size-4' : 'size-5'} />
      {!compact && (
        <span className="text-[10px]">{failed ? 'Asset failed to load' : 'Asset preview'}</span>
      )}
    </div>
  )
}

export function AdPreview({
  format,
  assetUrl,
  name,
  compact = false,
  ...size
}: Props): React.JSX.Element {
  const width = size.width ?? FORMAT_DIMS[format].width
  const height = size.height ?? FORMAT_DIMS[format].height
  const valid = isValidUrl(assetUrl)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    setFailed(false)
  }, [assetUrl])

  return (
    <div
      className="relative w-full overflow-hidden rounded-md border border-[rgba(55,50,47,0.12)] bg-[#F0ECE6]"
      style={{ aspectRatio: width / height }}
    >
      {valid && !failed ? (
        <AssetMedia
          format={format}
          assetUrl={assetUrl}
          name={name}
          onFail={() => setFailed(true)}
        />
      ) : (
        <EmptyMedia compact={compact} failed={valid} />
      )}
      <div className="absolute top-1 left-1 rounded-full bg-white/90 px-1.5 py-0.5 font-mono text-[8px] tracking-wider text-[#37322F] uppercase shadow-sm">
        {width}×{height}
      </div>
    </div>
  )
}
